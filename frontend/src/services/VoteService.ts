import { apiService } from './ApiService'
import type { CategoryVoteResult } from '../types/api'

export class VoteService {
  /** Encaminha o voto para a API, responsavel pela validacao e persistencia. */
  castVote(voterId: string, votedUserId: string, categoryId: string): Promise<{ accepted: boolean }> {
    return apiService.castVote(voterId, votedUserId, categoryId)
  }

  hasVoted(voterId: string, categoryId: string): Promise<boolean> {
    return apiService.hasVoted(voterId, categoryId)
  }

  getResults(categoryId: string): Promise<CategoryVoteResult[]> {
    return apiService.getResults(categoryId)
  }
}

export const voteService = new VoteService()
