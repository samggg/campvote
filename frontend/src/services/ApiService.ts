import { request } from './http/client'
import type { Category, User, CategoryEligibility } from '../types'
import type { CategoryCandidates, CategoryVoteResult, DashboardData } from '../types/api'

type ParticipantData = Pick<User, 'name' | 'birthDate' | 'cpf' | 'email' | 'city' | 'whatsapp' | 'church' | 'campus'>

class ApiService {
  // Vote endpoints
  async castVote(_voterId: string, votedUserId: string, categoryId: string) {
    return request<{ accepted: boolean }>('/votes', {
      method: 'POST',
      body: JSON.stringify({ votedUserId, categoryId }),
    })
  }

  async hasVoted(_voterId: string, categoryId: string) {
    return request<boolean>(`/votes/has-voted/${categoryId}`)
  }

  async getResults(categoryId: string) {
    return request<CategoryVoteResult[]>(`/votes/results/${categoryId}`)
  }

  // Categories
  async getCategories() {
    return request<Category[]>('/categories')
  }

  async getCategoryWithCandidates(categoryId: string) {
    return request<CategoryCandidates>(`/categories/${categoryId}/candidates`)
  }

  // Users
  async getUsers() {
    return request<User[]>('/users')
  }

  // Setup endpoints
  async importParticipants(participants: ParticipantData[]) {
    return request('/setup/import-participants', {
      method: 'POST',
      body: JSON.stringify({ participants }),
    })
  }

  async deleteParticipant(userId: string) {
    return request(`/setup/participants/${userId}`, {
      method: 'DELETE',
    })
  }

  async addCategory(name: string, description: string) {
    return request('/setup/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    })
  }

  async deleteCategory(categoryId: string) {
    return request(`/setup/categories/${categoryId}`, {
      method: 'DELETE',
    })
  }

  async resetAllData(password: string) {
    return request('/setup/reset', {
      method: 'POST',
      body: JSON.stringify({ password, confirmation: 'RESETAR' }),
    })
  }

  async getDashboardStats() {
    return request<DashboardData>('/admin/dashboard/stats')
  }

  async toggleVoting(categoryId: string) {
    return request(`/admin/categories/${categoryId}/toggle-voting`, {
      method: 'POST',
    })
  }
  getEligibility() { return request<CategoryEligibility[]>('/admin/eligibility') }
  addParticipant(name: string, birthDate: string, details: Omit<ParticipantData, 'name' | 'birthDate'> = {}) { return request<User>('/admin/users', { method: 'POST', body: JSON.stringify({ name, birthDate, ...details }) }) }
  setEligibility(id: string, categoryId: string, eligible: boolean) { return request('/admin/users/' + id + '/eligibility/' + categoryId, { method: 'PATCH', body: JSON.stringify({ eligible }) }) }

}

export const apiService = new ApiService()