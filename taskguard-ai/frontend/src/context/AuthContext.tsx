import { createContext, useContext, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { User, LoginRequest, RegisterRequest } from '@/types'
import { authService } from '@/services/auth'
import toast from 'react-hot-toast'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSetUser = useCallback((user: User | null) => {
    setUser(user)
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [])

  const login = useCallback(async (data: LoginRequest) => {
    setIsLoading(true)
    try {
      const response = await authService.login(data)
      localStorage.setItem('access_token', response.accessToken)
      handleSetUser(response.user)
      toast.success('Welcome back!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Invalid email or password'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [handleSetUser])

  const register = useCallback(async (data: RegisterRequest) => {
    setIsLoading(true)
    try {
      const response = await authService.register(data)
      localStorage.setItem('access_token', response.accessToken)
      handleSetUser(response.user)
      toast.success('Account created successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || error.response?.data?.errors?.[0] || 'Registration failed'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [handleSetUser])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      setUser(null)
      toast.success('Logged out successfully')
      window.location.href = '/login'
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        setUser: handleSetUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
