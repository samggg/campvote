// ─── Entidades principais ────────────────────────────────────────────────────

export interface User {
  id: string
  name: string
  birthDate: string     // formato YYYY-MM-DD — usado para autenticação
  cpf?: string
  email?: string
  city?: string
  whatsapp?: string
  church?: string
  campus?: string
  isAdmin: boolean
  status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'DELETED'
  createdAt: string     // ISO string
}

export interface Category {
  id: string
  name: string
  description?: string
  isActive: boolean
  votingOpen: boolean
  maxVotesPerUser: number
  createdAt: string
}

export interface Vote {
  id: string
  voterId: string
  votedUserId: string
  categoryId: string
  voteHash: string      // SHA-256(voterId+categoryId+timestamp)
  votedAt: string
  synced: boolean
}

export interface CategoryEligibility {
  id: string
  categoryId: string
  userId: string        // quem pode ser votado nessa categoria
}



export interface Settings {
  id: string
  key: string
  value: string
  createdAt: string
  updatedAt: string
}

// ─── Enums e tipos auxiliares ────────────────────────────────────────────────

export interface VoteResult {
  userId: string
  userName: string
  categoryId: string
  count: number
}

export interface CategoryWithVoteStatus extends Category {
  hasVoted: boolean
  eligibleCount: number
}