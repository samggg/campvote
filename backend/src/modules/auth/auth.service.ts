import { Injectable, UnauthorizedException } from '@nestjs/common'
import { Database } from '../../database/database.module'
import { digest, hashPassword, token, verifyPassword } from '../../common/security'
import { Identity, SessionsService } from '../sessions/sessions.service'
import { AdminLoginDto, QrDto, ReauthDto } from './auth.dto'
import { AuthRateService } from './auth-rate.service'

@Injectable()
export class AuthService {
  private dummy = hashPassword(token())
  constructor(private db: Database, private sessions: SessionsService, private rate: AuthRateService) {}
  async adminLogin(dto: AdminLoginDto) {
    await this.rate.check('admin:' + dto.email.trim().toLowerCase(), 20)
    const result = await this.db.atomic(async tx => {
      const admin = await tx.administrator.findUnique({ where: { email: dto.email.trim().toLowerCase() } })
      const passwordValid = await verifyPassword(admin?.passwordHash || await this.dummy, dto.password)
      const valid = !!admin && admin.status === 'ACTIVE' && passwordValid
      return valid && admin ? this.sessions.issue(tx, { administratorId: admin.id }) : null
    })
    if (!result) throw new UnauthorizedException('Credenciais inválidas.')
    return result
  }
  async reauthenticate(identity: Identity, dto: ReauthDto) {
    await this.rate.check('reauth:' + identity.administratorId)
    const ok = await this.db.atomic(async tx => {
      const admin = await tx.administrator.findUnique({ where: { id: identity.administratorId! } })
      return !!admin && admin.status === 'ACTIVE' && await verifyPassword(admin.passwordHash, dto.password)
    })
    if (!ok) throw new UnauthorizedException('Credenciais inválidas.')
  }
  async qr(dto: QrDto, login: boolean) {
    await this.rate.check('qr:' + dto.token, 20)
    const result = await this.db.atomic(async tx => {
      const credential = await tx.qrCredential.findUnique({ where: { tokenHash: digest(dto.token) }, include: { user: true } })
      if (!credential || credential.revokedAt || credential.user.status !== 'ACTIVE') return null
      if (!login) return { valid: true }
      return this.sessions.issue(tx, { userId: credential.userId, credentialId: credential.id })
    })
    if (!result) throw new UnauthorizedException('Credencial inválida.')
    return result
  }
  async password(identity: Identity, dto: ReauthDto & { newPassword: string }) {
    await this.reauthenticate(identity, dto)
    const passwordHash = await hashPassword(dto.newPassword)
    await this.db.atomic(async tx => {
      await tx.administrator.update({ where: { id: identity.administratorId! }, data: { passwordHash } })
      await tx.session.updateMany({ where: { administratorId: identity.administratorId }, data: { revokedAt: new Date() } })
    })
    return { ok: true }
  }
}
