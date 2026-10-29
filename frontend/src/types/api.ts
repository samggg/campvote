import type { Category, User } from './index'

// Formatos atualmente esperados pelo cliente; nao validam respostas em runtime.
export interface CategoryVoteResult {
  userId: string
  userName: string
  count: number
}

export interface CategoryCandidates {
  category: Category
  candidates: Pick<User, 'id' | 'name'>[]
}

export interface DashboardData {
  stats: { users: number; totalVotes: number; pending: number }
  categories: Category[]
}
