import { useState } from 'react'
import { Bell } from 'lucide-react'

export function PermissionBanner() {
  const [dismissed, setDismissed] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (!('Notification' in window)) return 'unsupported'
    return Notification.permission
  })

  const handleRequest = async () => {
    if (!('Notification' in window)) return
    const result = await Notification.requestPermission()
    setPermission(result)
  }

  if (dismissed || permission === 'granted' || permission === 'unsupported') return null

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
          <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
            Enable Notifications
          </p>
          <p className="mt-1 text-xs text-blue-700 dark:text-blue-300">
            Allow browser notifications to receive task reminders.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleRequest}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              Enable Notifications
            </button>
            {permission === 'denied' && (
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Please allow notifications in your browser settings.
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-300"
        >
          &times;
        </button>
      </div>
    </div>
  )
}
