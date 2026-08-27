import { Outlet } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Shield className="mx-auto h-12 w-12 text-primary-600" />
            <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
              TaskGuard AI
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              AI-Powered Smart Accountability Reminder
            </p>
          </div>
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
