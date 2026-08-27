import api from './api'
import type { DashboardResponse, DashboardStats, WeeklyProgress, MonthlyProgress, CategoryStats } from '@/types'

export const dashboardService = {
  async getDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard')
    return response.data
  },

  async getStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/dashboard/stats')
    return response.data
  },

  async getWeekly(): Promise<WeeklyProgress> {
    const response = await api.get<WeeklyProgress>('/dashboard/weekly')
    return response.data
  },

  async getMonthly(): Promise<MonthlyProgress> {
    const response = await api.get<MonthlyProgress>('/dashboard/monthly')
    return response.data
  },

  async getCategories(): Promise<CategoryStats> {
    const response = await api.get<CategoryStats>('/dashboard/categories')
    return response.data
  },
}
