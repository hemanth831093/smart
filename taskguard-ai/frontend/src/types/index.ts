export interface User {
  id: string
  fullName: string
  email: string
  phone?: string
  profileImage?: string
  createdAt: string
}

export interface Task {
  id: string
  userId: string
  title: string
  description?: string
  category: string
  priority: string
  reminderDate?: string
  reminderTime?: string
  proofRequired: boolean
  status: string
  createdAt: string
  updatedAt: string
}

export interface CreateTaskRequest {
  title: string
  description?: string
  category: string
  priority: string
  reminderDate?: string
  reminderTime?: string
  proofRequired?: boolean
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  category?: string
  priority?: string
  reminderDate?: string
  reminderTime?: string
  proofRequired?: boolean
  status?: string
}

export interface TasksListResponse {
  tasks: Task[]
  total: number
  pending: number
  completed: number
  missed: number
}

export type TaskCategory = 'medicine' | 'water' | 'study' | 'workout' | 'office' | 'personal'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskStatus = 'pending' | 'completed' | 'missed'

export interface TaskCompletion {
  id: string
  taskId: string
  completedAt: string
  verificationStatus: VerificationStatus
}

export type VerificationStatus = 'pending' | 'verified' | 'failed'

export interface AiVerification {
  id: string
  taskId: string
  imageUrl: string
  geminiResponse?: string
  verified: boolean
  createdAt: string
}

export interface TrustedContact {
  id: string
  userId: string
  name: string
  email: string
  relationship: string
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  taskId?: string
  taskTitle?: string
  title: string
  message: string
  type: string
  status: string
  scheduledAt?: string
  deliveredAt?: string
  readAt?: string
  createdAt: string
}

export type NotificationType = 'reminder' | 'snooze' | 'missed'

export interface DashboardStats {
  todayTasks: number
  completedToday: number
  pendingToday: number
  totalTasks: number
  pendingTasks: number
  completedTasks: number
  missedTasks: number
  completionPercentage: number
  currentStreak: number
  longestStreak: number
  weeklyCompleted: number
  weeklyTotal: number
  monthlyCompleted: number
  monthlyTotal: number
  categoryBreakdown: Record<string, number>
}

export interface DailyData {
  date: string
  dayName: string
  completed: number
  total: number
}

export interface WeeklyProgress {
  days: DailyData[]
  weeklyCompletionRate: number
}

export interface WeeklyData {
  weekLabel: string
  completed: number
  total: number
}

export interface MonthlyProgress {
  weeks: WeeklyData[]
  monthlyCompletionRate: number
}

export interface CategoryData {
  category: string
  total: number
  completed: number
  pending: number
  missed: number
  completionRate: number
}

export interface CategoryStats {
  categories: CategoryData[]
}

export interface RecentActivity {
  id: string
  taskTitle: string
  taskId: string
  type: string
  description: string
  timestamp: string
}

export interface DashboardResponse {
  stats: DashboardStats
  weekly: WeeklyProgress
  monthly: MonthlyProgress
  categories: CategoryStats
  recentActivity: RecentActivity[]
}

export interface AuthResponse {
  accessToken: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  phone?: string
  password: string
}

export interface UpdateProfileRequest {
  fullName?: string
  phone?: string
  profileImage?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ErrorResponse {
  status: number
  message: string
  timestamp: string
  errors: string[]
}

export const CATEGORIES = ['medicine', 'water', 'study', 'workout', 'office', 'personal'] as const
export const PRIORITIES = ['low', 'medium', 'high'] as const
export const STATUSES = ['pending', 'completed', 'missed'] as const
