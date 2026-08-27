import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import type { ReactNode } from 'react'
import type { Notification } from '@/types'
import { notificationService } from '@/services/notifications'
import { useAuth } from './AuthContext'
import { useBrowserNotification } from '@/hooks/useBrowserNotification'
import { startReminderAlarm, stopReminderAlarm, isAlarmPlaying } from '@/utils/sound'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  isAlarmActive: boolean
  activeAlarmTaskId: string | null
  stopAlarm: () => void
  markAsRead: (id: string) => Promise<void>
  refresh: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const { sendNotification } = useBrowserNotification()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading] = useState(false)
  const [isAlarmActive, setIsAlarmActive] = useState<boolean>(false)
  const [activeAlarmTaskId, setActiveAlarmTaskId] = useState<string | null>(null)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const processedNotifIds = useRef<Set<string>>(new Set())
  const isInitialized = useRef<boolean>(false)

  const stopAlarm = useCallback(() => {
    stopReminderAlarm()
    setIsAlarmActive(false)
    setActiveAlarmTaskId(null)
  }, [])

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const [notifs, count] = await Promise.all([
        notificationService.getAll(),
        notificationService.getUnreadCount(),
      ])
      setNotifications(notifs)
      setUnreadCount(count)

      // Sync active alarm playing state
      setIsAlarmActive(isAlarmPlaying())

      if (!isInitialized.current) {
        // Initial load: populate processed set so past notifications don't trigger sound or popups
        notifs.forEach((n) => processedNotifIds.current.add(n.id))
        isInitialized.current = true
      } else {
        // Subsequent poll checks: detect newly created notifications
        const newNotifs = notifs.filter((n) => !processedNotifIds.current.has(n.id))
        for (const n of newNotifs) {
          processedNotifIds.current.add(n.id)

          // Show browser notification
          sendNotification(n.title || 'TaskGuard AI Reminder', {
            body: n.message,
            tag: n.id,
          })

          // IMPORTANT: Only start continuous repeating alarm when notification.type === 'reminder'
          const alarmEnabled = localStorage.getItem('reminder_sound_enabled') !== 'false'
          if (alarmEnabled && n.type === 'reminder') {
            startReminderAlarm(n.id)
            setIsAlarmActive(true)
            if (n.taskId) {
              setActiveAlarmTaskId(n.taskId)
            }
          }
        }
      }
    } catch {
      // silent fail on poll
    }
  }, [isAuthenticated, sendNotification])

  useEffect(() => {
    if (isAuthenticated) {
      refresh()
      intervalRef.current = setInterval(refresh, 30_000)
    } else {
      isInitialized.current = false
      processedNotifIds.current.clear()
      stopAlarm()
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isAuthenticated, refresh, stopAlarm])

  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationService.markAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: 'read' } : n)),
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
      // silent fail
    }
  }, [])

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, loading, isAlarmActive, activeAlarmTaskId, stopAlarm, markAsRead, refresh }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
