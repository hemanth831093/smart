import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { LandingLayout, AuthLayout, AppLayout } from '@/components/layout'
import { ProtectedRoute } from './ProtectedRoute'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

const Landing = lazy(() => import('@/pages/Landing').then(m => ({ default: m.Landing })))
const Login = lazy(() => import('@/pages/Login').then(m => ({ default: m.Login })))
const Register = lazy(() => import('@/pages/Register').then(m => ({ default: m.Register })))
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword').then(m => ({ default: m.ForgotPassword })))
const Dashboard = lazy(() => import('@/pages/Dashboard').then(m => ({ default: m.Dashboard })))
const Tasks = lazy(() => import('@/pages/Tasks').then(m => ({ default: m.Tasks })))
const CreateTask = lazy(() => import('@/pages/CreateTask').then(m => ({ default: m.CreateTask })))
const TaskDetails = lazy(() => import('@/pages/TaskDetails').then(m => ({ default: m.TaskDetails })))
const Verification = lazy(() => import('@/pages/Verification').then(m => ({ default: m.Verification })))
const Contacts = lazy(() => import('@/pages/Contacts').then(m => ({ default: m.Contacts })))
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage').then(m => ({ default: m.NotificationsPage })))
const Progress = lazy(() => import('@/pages/Progress').then(m => ({ default: m.Progress })))
const Profile = lazy(() => import('@/pages/Profile').then(m => ({ default: m.Profile })))
const Settings = lazy(() => import('@/pages/Settings').then(m => ({ default: m.Settings })))

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingLayout />,
    children: [{ index: true, element: <Lazy><Landing /></Lazy> }],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Lazy><Login /></Lazy> },
      { path: '/register', element: <Lazy><Register /></Lazy> },
      { path: '/forgot-password', element: <Lazy><ForgotPassword /></Lazy> },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <Lazy><Dashboard /></Lazy> },
      { path: '/tasks', element: <Lazy><Tasks /></Lazy> },
      { path: '/tasks/create', element: <Lazy><CreateTask /></Lazy> },
      { path: '/tasks/:id', element: <Lazy><TaskDetails /></Lazy> },
      { path: '/tasks/:id/edit', element: <Lazy><CreateTask /></Lazy> },
      { path: '/verification', element: <Lazy><Verification /></Lazy> },
      { path: '/verification/:taskId', element: <Lazy><Verification /></Lazy> },
      { path: '/contacts', element: <Lazy><Contacts /></Lazy> },
      { path: '/notifications', element: <Lazy><NotificationsPage /></Lazy> },
      { path: '/progress', element: <Lazy><Progress /></Lazy> },
      { path: '/profile', element: <Lazy><Profile /></Lazy> },
      { path: '/settings', element: <Lazy><Settings /></Lazy> },
    ],
  },
])
