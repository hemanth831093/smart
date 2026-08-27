import { useState, useEffect } from 'react'
import { Flame, TrendingUp, Target, Calendar, Loader2, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js'
import { Pie, Bar, Line } from 'react-chartjs-2'
import { dashboardService } from '@/services/dashboard'
import { EmptyState } from '@/components/ui/EmptyState'
import type { DashboardResponse } from '@/types'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler)

export function Progress() {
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

  if (!data) {
    return (
      <EmptyState icon={TrendingUp} title="No data yet" description="Create some tasks to see your progress." />
    )
  }

  const s = data.stats
  const completionRate = s ? Math.round(s.completionPercentage) : 0

  const statusChartData = {
    labels: ['Completed', 'Pending', 'Missed'],
    datasets: [{
      data: [s.completedTasks, s.pendingTasks, s.missedTasks],
      backgroundColor: ['#22c55e', '#a855f7', '#ef4444'],
      borderWidth: 0,
    }],
  }

  const weeklyChartData = {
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
  }

  const monthlyChartData = {
    labels: data.monthly.weeks.map((w) => w.weekLabel),
    datasets: [{
      label: 'Completed',
      data: data.monthly.weeks.map((w) => w.completed),
      borderColor: '#7c3aed',
      backgroundColor: 'rgba(124, 58, 237, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  }

  const categoryChartData = {
    labels: data.categories.categories.map((c) => c.category.charAt(0).toUpperCase() + c.category.slice(1)),
    datasets: [{
      data: data.categories.categories.map((c) => c.total),
      backgroundColor: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
      borderWidth: 0,
    }],
  }

  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
    },
  }

  const pieOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, padding: 12 } } },
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Progress</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Track your task completion, streaks, and habits over time.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Current Streak', value: `${s.currentStreak} days`, icon: Flame, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
          { label: 'Longest Streak', value: `${s.longestStreak} days`, icon: TrendingUp, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
          { label: 'Tasks Done', value: String(s.completedTasks), icon: Calendar, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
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
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Status Breakdown</h2>
          <div className="flex h-52 items-center justify-center">
            {s.totalTasks > 0 && <Pie data={statusChartData} options={pieOpts} />}
            {s.totalTasks === 0 && (
              <p className="text-sm text-gray-500">No tasks yet</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Weekly Completion</h2>
          <div className="h-52">
            {data.weekly.days.some((d) => d.total > 0) && <Bar data={weeklyChartData} options={barOpts} />}
            {!data.weekly.days.some((d) => d.total > 0) && (
              <div className="flex h-full items-center justify-center">
                <p className="text-sm text-gray-500">No weekly data yet</p>
              </div>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            {s.weeklyCompleted}/{s.weeklyTotal} this week ({s.weeklyTotal ? Math.round(s.weeklyCompleted / s.weeklyTotal * 100) : 0}%)
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Monthly Trend</h2>
          <div className="h-52">
            {data.monthly.weeks.some((w) => w.total > 0) && <Line data={monthlyChartData} options={barOpts} />}
            {!data.monthly.weeks.some((w) => w.total > 0) && (
              <div className="flex h-full items-center justify-center">
                <p className="text-sm text-gray-500">No monthly data yet</p>
              </div>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            {s.monthlyCompleted}/{s.monthlyTotal} this month ({s.monthlyTotal ? Math.round(s.monthlyCompleted / s.monthlyTotal * 100) : 0}%)
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Category Distribution</h2>
          <div className="flex h-52 items-center justify-center">
            {data.categories.categories.length > 0 && <Pie data={categoryChartData} options={pieOpts} />}
            {data.categories.categories.length === 0 && (
              <p className="text-sm text-gray-500">No categories yet</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Category Breakdown</h2>
          <div className="space-y-4">
            {data.categories.categories.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium capitalize text-gray-900 dark:text-white">{cat.category}</span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {cat.completed}/{cat.total} ({Math.round(cat.completionRate)}%)
                  </span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-2 rounded-full bg-primary-600 transition-all"
                    style={{ width: `${cat.completionRate}%` }}
                  />
                </div>
                <div className="mt-1 flex gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500" />{cat.completed}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-purple-500" />{cat.pending}</span>
                  <span className="flex items-center gap-1"><XCircle className="h-3 w-3 text-red-500" />{cat.missed}</span>
                </div>
              </div>
            ))}
            {data.categories.categories.length === 0 && (
              <p className="text-sm text-gray-500">No data available</p>
            )}
          </div>
        </div>
      </div>

      {s.totalTasks > 0 && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Daily Progress</h2>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Today</span>
                <span className="font-medium text-gray-900 dark:text-white">{s.completedToday}/{s.todayTasks} tasks</span>
              </div>
              <div className="mt-2 h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-3 rounded-full bg-primary-600 transition-all"
                  style={{ width: `${s.todayTasks > 0 ? (s.completedToday / s.todayTasks) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Weekly Progress</h2>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">This week</span>
                <span className="font-medium text-gray-900 dark:text-white">{s.weeklyCompleted}/{s.weeklyTotal} tasks</span>
              </div>
              <div className="mt-2 h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-3 rounded-full bg-primary-600 transition-all"
                  style={{ width: `${s.weeklyTotal > 0 ? (s.weeklyCompleted / s.weeklyTotal) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Progress</h2>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">This month</span>
                <span className="font-medium text-gray-900 dark:text-white">{s.monthlyCompleted}/{s.monthlyTotal} tasks</span>
              </div>
              <div className="mt-2 h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-3 rounded-full bg-primary-600 transition-all"
                  style={{ width: `${s.monthlyTotal > 0 ? (s.monthlyCompleted / s.monthlyTotal) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
