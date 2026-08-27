import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { PermissionBanner } from '@/components/notifications/PermissionBanner'
import { AlarmBanner } from '@/components/notifications/AlarmBanner'
import { NotificationProvider } from '@/context/NotificationContext'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <NotificationProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-gray-50 dark:bg-surface-dark-secondary">
        <AlarmBanner />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <div className="flex flex-1 flex-col overflow-hidden">
            <header className="flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-surface-dark lg:px-6">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex-1" />
              <NotificationBell />
            </header>

            <main className="flex-1 overflow-y-auto p-4 lg:p-6">
              <PermissionBanner />
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </NotificationProvider>
  )
}
