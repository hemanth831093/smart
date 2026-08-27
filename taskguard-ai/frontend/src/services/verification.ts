import api from './api'
import type { Task } from '@/types'

export interface VerificationResult {
  id: string
  taskId: string
  taskTitle: string
  imageUrl: string
  aiResponse: string
  confidence: number
  verified: boolean
  createdAt: string
}

export interface UploadResponse {
  verification: VerificationResult
  taskStatus: string
  message: string
}

export const verificationService = {
  async uploadProof(taskId: string, file: File): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append('taskId', taskId)
    formData.append('file', file)
    const response = await api.post<UploadResponse>('/verification/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  async getHistory(taskId: string): Promise<VerificationResult[]> {
    const response = await api.get<VerificationResult[]>(`/verification/${taskId}`)
    return response.data
  },

  async getTask(taskId: string): Promise<Task> {
    const response = await api.get<Task>(`/tasks/${taskId}`)
    return response.data
  },
}
