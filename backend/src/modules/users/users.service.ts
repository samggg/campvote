import { BadRequestException, Injectable } from '@nestjs/common'
import { Database } from '../../database/database.module'
import { digest, token } from '../../common/security'
import { UpdateUserDto, UserDto } from './users.dto'
export const userSelect = { id: true, name: true, identifier: true, birthDate: true, cpf: true, email: true, city: true, whatsapp: true, church: true, campus: true,  status: true, createdAt: true } as const
@Injectable()
export class UsersService {
  constructor(private db: Database) {}
  list() { return this.db.user.findMany({ where: { status: { not: 'DELETED' } }, select: userSelect, orderBy: { name: 'asc' } }) }
  get(id: string) { return this.db.user.findUniqueOrThrow({ where: { id }, select: userSelect }) }
  async createMany(items: UserDto[]) {
    const data = items.map(item => {
      if (!item.name.trim() || item.birthDate > new Date().toISOString().slice(0, 10)) throw new BadRequestException('Nome ou nascimento inválido.')
      return { name: item.name.trim(), nameKey: item.name.trim().toLocaleLowerCase('pt-BR'), birthDate: item.birthDate, cpf: item.cpf ?? '', email: item.email ?? '', city: item.city ?? '', whatsapp: item.whatsapp ?? '', church: item.church ?? 'Paz Church Manaus', campus: item.campus ?? '' }
    })
    return this.db.atomic(async tx => {
      const cats = await tx.category.findMany({ where: { isActive: true }, select: { id: true } })
      const users = []
      for (const entry of data) {
        const user = await tx.user.create({ data: entry, select: userSelect })
        await tx.categoryEligibility.createMany({ data: cats.map(c => ({ userId: user.id, categoryId: c.id })) })
        users.push(user)
      }
      return users
    })
  }
  async update(id: string, dto: UpdateUserDto) {
    if (dto.name !== undefined && !dto.name.trim() || dto.birthDate && dto.birthDate > new Date().toISOString().slice(0, 10)) throw new BadRequestException('Dados inválidos.')
    return this.db.atomic(async tx => {
      const user = await tx.user.update({ where: { id, status: { not: 'DELETED' } }, data: { name: dto.name?.trim(), nameKey: dto.name?.trim().toLocaleLowerCase('pt-BR'), birthDate: dto.birthDate, cpf: dto.cpf ?? undefined, email: dto.email ?? undefined, city: dto.city ?? undefined, whatsapp: dto.whatsapp ?? undefined, church: dto.church ?? undefined, campus: dto.campus ?? undefined }, select: userSelect })
      return user
    })
  }
  async status(id: string, status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'DELETED') {
    return this.db.atomic(async tx => {
      const user = await tx.user.update({ where: { id, status: { not: 'DELETED' } }, data: { status }, select: userSelect })
      if (status !== 'ACTIVE') {
        await tx.session.updateMany({ where: { userId: id }, data: { revokedAt: new Date() } })
        await tx.qrCredential.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })
      }
      return user
    })
  }
  async qr(id: string, issue: boolean, regenerate = false) {
    return this.db.atomic(async tx => {
      const user = await tx.user.findUniqueOrThrow({ where: { id } })
      if (issue && user.status !== 'ACTIVE') throw new BadRequestException('Participante inativo.')
      const exists = await tx.qrCredential.count({ where: { userId: id, revokedAt: null } })
      if (issue && exists && !regenerate) throw new BadRequestException('Já existe um QR ativo. Use regenerar.')
      await tx.qrCredential.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })
      await tx.session.updateMany({ where: { userId: id }, data: { revokedAt: new Date() } })
      if (!issue) return { ok: true }
      const raw = token()
      await tx.qrCredential.create({ data: { userId: id, tokenHash: digest(raw) } })
      return { token: raw, userId: id }
    })
  }
}
