import api from './api'
import type { Task, CreateTaskRequest, UpdateTaskRequest } from '@/types'

interface TasksListResponse {
  tasks: Task[]
  total: number
  pending: number
  completed: number
  missed: number
}

export const taskService = {
  async getAll(category?: string, status?: string): Promise<TasksListResponse> {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (status) params.set('status', status)
    const response = await api.get<TasksListResponse>(`/tasks?${params}`)
    return response.data
  },

  async search(query: string): Promise<Task[]> {
    const response = await api.get<Task[]>(`/tasks/search?q=${encodeURIComponent(query)}`)
    return response.data
  },

  async getById(id: string): Promise<Task> {
    const response = await api.get<Task>(`/tasks/${id}`)
    return response.data
  },

  async create(data: CreateTaskRequest): Promise<Task> {
    const response = await api.post<Task>('/tasks', data)
    return response.data
  },

  async update(id: string, data: UpdateTaskRequest): Promise<Task> {
    const response = await api.put<Task>(`/tasks/${id}`, data)
    return response.data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`)
  },

  async complete(id: string): Promise<Task> {
    const response = await api.patch<Task>(`/tasks/${id}/complete`)
    return response.data
  },
}
