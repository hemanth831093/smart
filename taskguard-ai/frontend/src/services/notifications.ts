import api from './api'
import type { Notification } from '@/types'

export const notificationService = {
  async getAll(): Promise<Notification[]> {
    const response = await api.get<Notification[]>('/notifications')
    return response.data
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<{ count: number }>('/notifications/unread')
    return response.data.count
  },

  async markAsRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`)
  },

  async snooze(taskId: string, minutes: number): Promise<void> {
    await api.post(`/notifications/tasks/${taskId}/snooze`, { minutes })
  },
}
