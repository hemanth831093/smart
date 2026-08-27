import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ListTodo } from 'lucide-react'
import { taskService } from '@/services/tasks'
import { TaskCard } from '@/components/tasks/TaskCard'
import { TaskFilter } from '@/components/tasks/TaskFilter'
import { EmptyState } from '@/components/ui/EmptyState'
import { CardSkeleton } from '@/components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import type { Task } from '@/types'

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (debouncedSearch) {
        const results = await taskService.search(debouncedSearch)
        setTasks(results)
      } else {
        const response = await taskService.getAll(category || undefined, status || undefined)
        setTasks(response.tasks)
      }
    } catch (err: any) {
      setError('Failed to load tasks')
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category, status])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
  }

  const hasFilters = search || category || status

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage and track all your tasks.
          </p>
        </div>
        <Link
          to="/tasks/create"
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          <Plus className="h-4 w-4" />
          New Task
        </Link>
      </div>

      <TaskFilter
        search={search}
        category={category}
        status={status}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onStatusChange={setStatus}
        onClear={clearFilters}
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
          <p className="text-red-700 dark:text-red-400">{error}</p>
          <button onClick={fetchTasks} className="mt-3 text-sm font-medium text-red-600 hover:text-red-500">
            Try again
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title={hasFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasFilters
              ? 'Try adjusting your search or filters.'
              : 'Create your first task to get started with TaskGuard AI.'
          }
          action={
            !hasFilters ? (
              <Link
                to="/tasks/create"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Create Task
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
            />
          ))}
        </div>
      )}
    </div>
  )
}
