import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Prisma } from '@prisma/client'
import { Database } from '../../database/database.module'
import { digest, token } from '../../common/security'

export const sessionInclude = { user: true, administrator: true, credential: true } as const
export type Identity = Prisma.SessionGetPayload<{ include: typeof sessionInclude }>
export function validSession(s: Identity | null, admin?: boolean): s is Identity {
  return !!s && !s.revokedAt && s.expiresAt > new Date() &&
    (admin === undefined || !!s.administratorId === admin) &&
    (s.administratorId ? s.administrator?.status === 'ACTIVE' :
      s.user?.status === 'ACTIVE' && !!s.credential && !s.credential.revokedAt)
}
export function publicIdentity(s: Identity) {
  const actor = s.administrator || s.user!
  return { id: actor.id, name: actor.name, isAdmin: !!s.administratorId, createdAt: actor.createdAt,
    birthDate: s.user?.birthDate || '' }
}
@Injectable()
export class SessionsService {
  constructor(private db: Database, private jwt: JwtService) {}
  async issue(tx: Prisma.TransactionClient, data: { userId?: string; administratorId?: string; credentialId?: string }) {
    const session = await tx.session.create({ data: { ...data, expiresAt: new Date(Date.now() + 12 * 3600000) }, include: sessionInclude })
    return this.tokens(tx, session)
  }
  private async tokens(tx: Prisma.TransactionClient, session: Identity) {
    const refresh = token()
    await tx.refreshToken.create({ data: { tokenHash: digest(refresh), sessionId: session.id, expiresAt: session.expiresAt } })
    return { accessToken: this.jwt.sign({ sid: session.id }, { subject: session.userId || session.administratorId!, expiresIn: '5m', audience: 'campvote', issuer: 'campvote' }), refresh, user: publicIdentity(session) }
  }
  async authenticate(raw: string) {
    try {
      const payload = this.jwt.verify<{ sid: string }>(raw, { audience: 'campvote', issuer: 'campvote', algorithms: ['HS256'] })
      const session = await this.db.session.findUnique({ where: { id: payload.sid }, include: sessionInclude })
      if (!validSession(session)) throw new UnauthorizedException()
      return session
    } catch { throw new UnauthorizedException('Sessão inválida ou expirada.') }
  }
  async refresh(raw: string, admin: boolean) {
    const result = await this.db.atomic(async tx => {
      const saved = await tx.refreshToken.findUnique({ where: { tokenHash: digest(raw) }, include: { session: { include: sessionInclude } } })
      if (!saved || !validSession(saved.session, admin)) return null
      if (saved.consumedAt || saved.expiresAt <= new Date()) {
        await tx.session.update({ where: { id: saved.sessionId }, data: { revokedAt: new Date() } })
        return null
      }
      await tx.refreshToken.update({ where: { id: saved.id }, data: { consumedAt: new Date() } })
      return this.tokens(tx, saved.session)
    })
    if (!result) throw new UnauthorizedException('Sessão inválida ou expirada.')
    return result
  }
}
