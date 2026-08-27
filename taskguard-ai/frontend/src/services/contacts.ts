import api from './api'
import type { TrustedContact } from '@/types'

export const contactService = {
  async getAll(): Promise<TrustedContact[]> {
    const response = await api.get<TrustedContact[]>('/contacts')
    return response.data
  },

  async getById(id: string): Promise<TrustedContact> {
    const response = await api.get<TrustedContact>(`/contacts/${id}`)
    return response.data
  },

  async create(data: { name: string; email: string; relationship: string }): Promise<TrustedContact> {
    const response = await api.post<TrustedContact>('/contacts', data)
    return response.data
  },

  async update(id: string, data: { name: string; email: string; relationship: string }): Promise<TrustedContact> {
    const response = await api.put<TrustedContact>(`/contacts/${id}`, data)
    return response.data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/contacts/${id}`)
  },
}
