import { useState, useCallback } from 'react'
import { Bell, Palette, Shield, Moon, Sun, CheckCheck, Volume2, BellOff } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useBrowserNotification } from '@/hooks/useBrowserNotification'
import { useNotifications } from '@/context/NotificationContext'
import { startReminderAlarm, unlockAudioContext } from '@/utils/sound'
import toast from 'react-hot-toast'

export function Settings() {
  const { theme, toggleTheme } = useTheme()
  const { permission, requestPermission } = useBrowserNotification()
  const { isAlarmActive, stopAlarm } = useNotifications()

  const [reminderSound, setReminderSound] = useState<boolean>(() => {
    return localStorage.getItem('reminder_sound_enabled') !== 'false'
  })
  const [snoozeDuration, setSnoozeDuration] = useState(5)

  const handleToggleSound = useCallback(() => {
    setReminderSound((prev) => {
      const next = !prev
      localStorage.setItem('reminder_sound_enabled', String(next))
      if (next) {
        unlockAudioContext()
      } else {
        stopAlarm()
      }
      return next
    })
  }, [stopAlarm])

  const handleTestAlarm = useCallback(async () => {
    await unlockAudioContext()
    startReminderAlarm('test_alarm')
    toast.success('Test alarm started! Click Stop Alarm to silence.')
  }, [])

  const handleStopAlarm = useCallback(() => {
    stopAlarm()
    toast.success('Alarm stopped')
  }, [stopAlarm])

  const handleRequestPermission = useCallback(async () => {
    const result = await requestPermission()
    if (result === 'granted') {
      toast.success('Notifications enabled')
    } else if (result === 'denied') {
      toast.error('Please enable notifications in your browser settings')
    }
  }, [requestPermission])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Customize your application preferences.
        </p>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <Bell className="h-5 w-5 text-primary-600" />
            Notification Preferences
          </h2>
          <div className="mt-4 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Browser Notifications
                </p>
                <p className="text-xs text-gray-500">
                  Receive task reminders via browser notifications
                </p>
              </div>
              {permission === 'granted' ? (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCheck className="h-4 w-4" />
                  Enabled
                </span>
              ) : (
                <button
                  onClick={handleRequestPermission}
                  className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
                >
                  {permission === 'denied' ? 'Blocked - Change in Browser' : 'Enable'}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Reminder Alarm
                </p>
                <p className="text-xs text-gray-500">
                  Play a continuous repeating alarm when a reminder is triggered
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isAlarmActive ? (
                  <button
                    onClick={handleStopAlarm}
                    className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white shadow hover:bg-red-700"
                  >
                    <BellOff className="h-3.5 w-3.5" />
                    Stop Alarm
                  </button>
                ) : (
                  <button
                    onClick={handleTestAlarm}
                    className="flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Test Alarm
                  </button>
                )}
                <button
                  onClick={handleToggleSound}
                  className={`relative h-6 w-11 rounded-full transition-colors ${reminderSound ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-700'}`}
                  aria-label="Toggle reminder alarm"
                >
                  <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${reminderSound ? 'translate-x-5' : ''}`} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Default Snooze Duration
                </p>
                <p className="text-xs text-gray-500">
                  How long to snooze a reminder (minutes)
                </p>
              </div>
              <select
                value={snoozeDuration}
                onChange={(e) => setSnoozeDuration(Number(e.target.value))}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <option value={5}>5 min</option>
                <option value={10}>10 min</option>
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <Palette className="h-5 w-5 text-primary-600" />
            Appearance
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Theme</p>
                <p className="text-xs text-gray-500">Switch between light and dark mode</p>
              </div>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <Shield className="h-5 w-5 text-primary-600" />
            Privacy
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Data Sharing
                </p>
                <p className="text-xs text-gray-500">
                  Allow anonymous usage data to improve the app
                </p>
              </div>
              <button className="relative h-6 w-11 rounded-full bg-gray-300 dark:bg-gray-700">
                <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
