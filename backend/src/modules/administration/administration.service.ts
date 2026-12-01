import { Injectable } from '@nestjs/common'
import { Database } from '../../database/database.module'
@Injectable()
export class AdministrationService {
  constructor(private db: Database) {}
  async dashboard() {
    const [users, totalVotes, categories] = await Promise.all([this.db.user.count({ where: { status: 'ACTIVE' } }), this.db.vote.count(), this.db.category.findMany()])
    return { stats: { users, totalVotes, pending: Math.max(0, users * categories.length - totalVotes) }, categories }
  }
  async reset() {
    await this.db.atomic(async tx => {
      await tx.session.updateMany({ where: { userId: { not: null } }, data: { revokedAt: new Date() } })
      await tx.vote.deleteMany()
      await tx.categoryEligibility.deleteMany()
      await tx.category.deleteMany()
      await tx.session.deleteMany({ where: { userId: { not: null } } })
      await tx.qrCredential.deleteMany()
      await tx.user.deleteMany()
    })
    return { ok: true }
  }
}
