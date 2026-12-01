import { BadRequestException, Injectable } from '@nestjs/common'
import { Database } from '../../database/database.module'
@Injectable()
export class CategoriesService {
  constructor(private db: Database) {}
  list(admin: boolean) { return this.db.category.findMany({ where: admin ? {} : { isActive: true }, orderBy: { createdAt: 'asc' } }) }
  async candidates(id: string) {
    const category = await this.db.category.findUniqueOrThrow({ where: { id, isActive: true } })
    const entries = await this.db.categoryEligibility.findMany({ where: { categoryId: id, user: { status: 'ACTIVE' } }, select: { user: { select: { id: true, name: true } } } })
    return { category, candidates: entries.map(e => e.user) }
  }
  create(name: string, description: string) {
    if (!name.trim()) throw new BadRequestException('Informe o nome.')
    return this.db.atomic(async tx => {
      const category = await tx.category.create({ data: { name: name.trim(), description } })
      const users = await tx.user.findMany({ where: { status: 'ACTIVE' }, select: { id: true } })
      await tx.categoryEligibility.createMany({ data: users.map(u => ({ categoryId: category.id, userId: u.id })) })
      return category
    })
  }
  toggle(id: string) {
    return this.db.atomic(async tx => {
      const category = await tx.category.findUniqueOrThrow({ where: { id } })
      const result = await tx.category.update({ where: { id }, data: { votingOpen: !category.votingOpen } })
      return result
    })
  }
  remove(id: string) {
    return this.db.atomic(async tx => {
      await tx.category.delete({ where: { id } })
      return { ok: true }
    })
  }
}
