import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { Database } from '../../database/database.module'
import { digest } from '../../common/security'
import { Identity, sessionInclude, validSession } from '../sessions/sessions.service'
@Injectable()
export class VotesService {
  constructor(private db: Database) {}
  cast(identity: Identity, categoryId: string, votedUserId: string) {
    return this.db.atomic(async tx => {
      const session = await tx.session.findUnique({ where: { id: identity.id }, include: sessionInclude })
      if (!validSession(session, false)) throw new UnauthorizedException()
      const category = await tx.category.findUnique({ where: { id: categoryId } })
      const candidate = await tx.categoryEligibility.findUnique({ where: { categoryId_userId: { categoryId, userId: votedUserId } }, include: { user: true } })
      if (!category?.isActive || !category.votingOpen) throw new BadRequestException('Votação encerrada.')
      if (session.userId === votedUserId) throw new BadRequestException('Não é permitido votar em si mesmo.')
      if (!candidate || candidate.user.status !== 'ACTIVE') throw new BadRequestException('Candidato inelegível.')
      const votedAt = new Date()
      const vote = await tx.vote.create({ data: { voterId: session.userId!, votedUserId, categoryId, votedAt,
        voteHash: digest(session.userId! + categoryId + votedAt.toISOString()) } })
      // Never return the voter/candidate association.
      return { id: vote.id, categoryId, votedAt, accepted: true }
    })
  }
  async results(categoryId: string) {
    await this.db.category.findUniqueOrThrow({ where: { id: categoryId } })
    const groups = await this.db.vote.groupBy({ by: ['votedUserId'], where: { categoryId }, _count: { _all: true }, orderBy: { _count: { votedUserId: 'desc' } } })
    const users = await this.db.user.findMany({ where: { id: { in: groups.map(g => g.votedUserId) } }, select: { id: true, name: true } })
    return groups.map(g => ({ userId: g.votedUserId, userName: users.find(u => u.id === g.votedUserId)!.name, count: g._count._all }))
  }
}
