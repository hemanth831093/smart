import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Edit2, Trash2, Clock, Calendar, CheckCircle2,
  Hourglass, AlertCircle, Upload, Loader2,
} from 'lucide-react'
import { taskService } from '@/services/tasks'
import { EmptyState } from '@/components/ui/EmptyState'
import toast from 'react-hot-toast'
import type { Task } from '@/types'

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'text-yellow-700 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400' },
  completed: { label: 'Completed', color: 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
  missed: { label: 'Missed', color: 'text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
}

const priorityColors: Record<string, string> = {
  high: 'text-red-600',
  medium: 'text-yellow-600',
  low: 'text-green-600',
}

export function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    taskService
      .getById(id)
      .then(setTask)
      .catch(() => setError('Task not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleComplete = async () => {
    if (!id) return
    setCompleting(true)
    try {
      const updated = await taskService.complete(id)
      setTask(updated)
      toast.success('Task marked as completed!')
    } catch {
      toast.error('Failed to complete task')
    } finally {
      setCompleting(false)
    }
  }

  const handleDelete = async () => {
    if (!id) return
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await taskService.delete(id)
      toast.success('Task deleted')
      navigate('/tasks')
    } catch {
      toast.error('Failed to delete task')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (error || !task) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Task not found"
        description="The task you're looking for doesn't exist or has been deleted."
        action={
          <Link to="/tasks" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white">
            Back to Tasks
          </Link>
        }
      />
    )
  }

  const statusInfo = statusConfig[task.status] || statusConfig.pending

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Task Details</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">View and manage this task.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/tasks/${id}/edit`}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <Edit2 className="h-4 w-4" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-surface-dark">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={`rounded-lg p-3 ${statusInfo.color}`}>
              {task.status === 'completed' ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : task.status === 'missed' ? (
                <AlertCircle className="h-6 w-6" />
              ) : (
                <Hourglass className="h-6 w-6" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{task.title}</h2>
              <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-medium ${statusInfo.color}`}>
                {statusInfo.label}
              </span>
            </div>
          </div>
        </div>

        {task.description && (
          <div className="mt-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-900">
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{task.description}</p>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <p className="text-xs text-gray-500">Category</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white capitalize">{task.category}</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <p className="text-xs text-gray-500">Priority</p>
            <p className={`mt-1 text-sm font-medium capitalize ${priorityColors[task.priority] || ''}`}>{task.priority}</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
            <p className="text-xs text-gray-500">Proof Required</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
              {task.proofRequired ? 'Yes' : 'No'}
            </p>
          </div>
        </div>

        {(task.reminderDate || task.reminderTime) && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {task.reminderDate && (
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-500">Reminder Date</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{task.reminderDate}</p>
                </div>
              </div>
            )}
            {task.reminderTime && (
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-500">Reminder Time</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{task.reminderTime}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {task.status === 'pending' && (
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleComplete}
              disabled={completing}
              className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {completing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Mark Complete
            </button>
            {task.proofRequired && (
              <Link
                to={`/verification/${task.id}`}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <Upload className="h-4 w-4" />
                Upload Proof
              </Link>
            )}
          </div>
        )}

        <div className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-800">
          <div className="flex gap-6 text-xs text-gray-500">
            <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
            <span>Updated: {new Date(task.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
