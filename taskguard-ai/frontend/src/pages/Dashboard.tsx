import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ListTodo, CheckCircle2, Clock, AlertTriangle, Flame, PlusCircle,
  Camera, TrendingUp, Target, BarChart3, Loader2,
} from 'lucide-react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Filler } from 'chart.js'
import { Pie, Bar, Line } from 'react-chartjs-2'
import { useAuth } from '@/context/AuthContext'
import { dashboardService } from '@/services/dashboard'
import type { DashboardResponse } from '@/types'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Filler)

export function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService.getDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  const s = data?.stats
  const completionRate = s ? Math.round(s.completionPercentage) : 0

  const statusChartData = s ? {
    labels: ['Completed', 'Pending', 'Missed'],
    datasets: [{
      data: [s.completedTasks, s.pendingTasks, s.missedTasks],
      backgroundColor: ['#22c55e', '#a855f7', '#ef4444'],
      borderWidth: 0,
    }],
  } : null

  const weeklyChartData = data?.weekly ? {
    labels: data.weekly.days.map((d) => d.dayName),
    datasets: [
      {
        label: 'Completed',
        data: data.weekly.days.map((d) => d.completed),
        backgroundColor: '#22c55e',
        borderRadius: 4,
      },
      {
        label: 'Total',
        data: data.weekly.days.map((d) => d.total),
        backgroundColor: '#e5e7eb',
        borderRadius: 4,
      },
    ],
  } : null

  const monthlyChartData = data?.monthly ? {
    labels: data.monthly.weeks.map((w) => w.weekLabel),
    datasets: [{
      label: 'Completed',
      data: data.monthly.weeks.map((w) => w.completed),
      borderColor: '#7c3aed',
      backgroundColor: 'rgba(124, 58, 237, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  } : null

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } } },
  }

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, padding: 12 } } },
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Welcome back{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}! Here&apos;s your task overview.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
            <Flame className="h-4 w-4" />
            {s?.currentStreak || 0} day streak
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Today's Tasks", value: s?.todayTasks ?? '-', icon: ListTodo, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
          { label: 'Completed Today', value: s?.completedToday ?? '-', icon: CheckCircle2, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
          { label: 'Pending', value: s?.pendingTasks ?? '-', icon: Clock, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
          { label: 'Missed', value: s?.missedTasks ?? '-', icon: AlertTriangle, color: 'text-red-600 bg-red-100 dark:bg-red-900/30' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
              <div className={`rounded-lg p-3 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Current Streak', value: s?.currentStreak ? `${s.currentStreak} days` : '0 days', icon: Flame, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
          { label: 'Longest Streak', value: s?.longestStreak ? `${s.longestStreak} days` : '0 days', icon: TrendingUp, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
          { label: 'Total Tasks', value: s?.totalTasks ?? '-', icon: BarChart3, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-surface-dark">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
              <div className={`rounded-lg p-3 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Task Status</h2>
          <div className="flex h-48 items-center justify-center">
            {statusChartData && <Pie data={statusChartData} options={pieOptions} />}
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Completed</span>
              <span className="font-medium">{s?.completedTasks || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Pending</span>
              <span className="font-medium">{s?.pendingTasks || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Missed</span>
              <span className="font-medium">{s?.missedTasks || 0}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Weekly Progress</h2>
          <div className="h-48">
            {weeklyChartData && <Bar data={weeklyChartData} options={chartOptions} />}
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            {s?.weeklyCompleted || 0}/{s?.weeklyTotal || 0} tasks this week ({s?.weeklyTotal ? Math.round((s.weeklyCompleted / s.weeklyTotal) * 100) : 0}%)
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Monthly Trend</h2>
          <div className="h-48">
            {monthlyChartData && <Line data={monthlyChartData} options={chartOptions} />}
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            {s?.monthlyCompleted || 0}/{s?.monthlyTotal || 0} tasks this month ({s?.monthlyTotal ? Math.round((s.monthlyCompleted / s.monthlyTotal) * 100) : 0}%)
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Categories</h2>
          <div className="grid grid-cols-2 gap-4">
            {data?.categories.categories.map((cat) => (
              <div key={cat.category} className="rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                <p className="text-sm font-medium capitalize text-gray-900 dark:text-white">{cat.category}</p>
                <p className="mt-1 text-lg font-bold text-primary-600">{Math.round(cat.completionRate)}%</p>
                <p className="text-xs text-gray-500">{cat.completed}/{cat.total} done</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/tasks/create" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-900/20">
              <PlusCircle className="h-5 w-5 shrink-0 text-primary-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">New Task</span>
            </Link>
            <Link to="/verification" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-900/20">
              <Camera className="h-5 w-5 shrink-0 text-primary-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Verify Task</span>
            </Link>
            <Link to="/progress" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-900/20">
              <TrendingUp className="h-5 w-5 shrink-0 text-primary-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">View Progress</span>
            </Link>
            <Link to="/tasks" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-900/20">
              <ListTodo className="h-5 w-5 shrink-0 text-primary-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">All Tasks</span>
            </Link>
          </div>
        </div>
      </div>

      {data?.recentActivity && data.recentActivity.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
          <div className="space-y-3">
            {data.recentActivity.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex items-center gap-3 text-sm">
                <div className={`rounded-full p-1.5 ${
                  activity.type === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' :
                  activity.type === 'missed' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' :
                  'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                }`}>
                  {activity.type === 'completed' ? <CheckCircle2 className="h-3.5 w-3.5" /> :
                   activity.type === 'missed' ? <Clock className="h-3.5 w-3.5" /> :
                   <PlusCircle className="h-3.5 w-3.5" />}
                </div>
                <Link to={`/tasks/${activity.taskId}`} className="flex-1 text-gray-700 hover:text-primary-600 dark:text-gray-300">
                  {activity.description}
                </Link>
                <span className="shrink-0 text-xs text-gray-400">
                  {new Date(activity.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
