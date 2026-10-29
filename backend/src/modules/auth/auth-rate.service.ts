import { HttpException, Injectable } from '@nestjs/common'
import { Database } from '../../database/database.module'
import { digest } from '../../common/security'
@Injectable()
export class AuthRateService {
  constructor(private db: Database) {}
  async check(key: string, limit = 10) {
    const accepted = await this.db.atomic(async tx => {
      const id = digest(key)
      const current = await tx.authRate.findUnique({ where: { key: id } })
      const now = new Date()
      if (!current || current.expiresAt <= now) {
        await tx.authRate.upsert({ where: { key: id }, create: { key: id, attempts: 1, expiresAt: new Date(Date.now() + 300000) }, update: { attempts: 1, expiresAt: new Date(Date.now() + 300000) } })
        return true
      }
      if (current.attempts >= limit) return false
      await tx.authRate.update({ where: { key: id }, data: { attempts: { increment: 1 } } })
      return true
    })
    if (!accepted) throw new HttpException('Muitas tentativas. Aguarde cinco minutos.', 429)
  }
}
