import { useState, useCallback, useEffect } from 'react'

type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported'

export function useBrowserNotification() {
  const [permission, setPermission] = useState<PermissionState>(() => {
    if (!('Notification' in window)) return 'unsupported'
    return Notification.permission as PermissionState
  })

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      setPermission('unsupported')
      return 'unsupported' as PermissionState
    }
    const result = await Notification.requestPermission()
    setPermission(result as PermissionState)
    return result as PermissionState
  }, [])

  const sendNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (permission !== 'granted') return
      const notification = new Notification(title, {
        icon: '/favicon.svg',
        ...options,
      })
      return notification
    },
    [permission],
  )

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission as PermissionState)
    }
  }, [])

  return { permission, requestPermission, sendNotification }
}
