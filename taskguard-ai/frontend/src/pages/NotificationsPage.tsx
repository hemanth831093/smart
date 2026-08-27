import { useState } from 'react'
import { Bell, CheckCheck, AlertCircle, Clock, Loader2, RefreshCw } from 'lucide-react'
import { useNotifications } from '@/context/NotificationContext'
import { EmptyState } from '@/components/ui/EmptyState'
import { CardSkeleton } from '@/components/ui/LoadingSpinner'
import type { Notification } from '@/types'

const typeConfig: Record<string, { icon: typeof Bell; label: string; color: string }> = {
  reminder: { icon: Bell, label: 'Reminder', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
  snooze: { icon: Clock, label: 'Snoozed', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400' },
  missed: { icon: AlertCircle, label: 'Missed', color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
}

const filters = ['All', 'Unread', 'Read'] as const

export function NotificationsPage() {
  const { notifications, loading, markAsRead, refresh } = useNotifications()
  const [activeFilter, setActiveFilter] = useState<string>('All')
  const [markingIds, setMarkingIds] = useState<Set<string>>(new Set())

  const filtered = notifications.filter((n) => {
    if (activeFilter === 'All') return true
    if (activeFilter === 'Unread') return n.status === 'pending'
    return n.status === 'read'
  })

  const handleMarkAsRead = async (id: string) => {
    setMarkingIds((prev) => new Set(prev).add(id))
    await markAsRead(id)
    setMarkingIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => n.status === 'pending')
    for (const n of unread) {
      await markAsRead(n.id)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Stay updated with your task reminders and alerts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === filter
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={activeFilter === 'All' ? 'No notifications' : 'No matching notifications'}
          description={
            activeFilter === 'All'
              ? 'You\'re all caught up! Notifications will appear here.'
              : `No ${activeFilter.toLowerCase()} notifications.`
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((notif: Notification) => {
            const config = typeConfig[notif.type] || typeConfig.reminder
            const Icon = config.icon
            return (
              <div
                key={notif.id}
                className={`flex items-start gap-4 rounded-xl border p-4 transition-colors ${
                  notif.status === 'pending'
                    ? 'border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-900/10'
                    : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-surface-dark'
                }`}
              >
                <div className={`rounded-lg p-2 ${config.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-medium text-gray-500">{config.label}</span>
                      <h3 className={`text-sm font-medium ${notif.status === 'pending' ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                        {notif.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {notif.createdAt && (
                        <span className="text-xs text-gray-500">
                          {new Date(notif.createdAt).toLocaleDateString()}{' '}
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{notif.message}</p>
                  {notif.status === 'pending' && (
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      disabled={markingIds.has(notif.id)}
                      className="mt-2 flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-500"
                    >
                      {markingIds.has(notif.id) ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCheck className="h-3 w-3" />
                      )}
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
