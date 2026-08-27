import { Link } from 'react-router-dom'
import { Clock, CheckCircle2, Hourglass, AlertCircle } from 'lucide-react'
import type { Task } from '@/types'
import { cn } from '@/utils/cn'

const statusConfig: Record<string, { icon: typeof Clock; color: string }> = {
  pending: { icon: Hourglass, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400' },
  completed: { icon: CheckCircle2, color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
  missed: { icon: AlertCircle, color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
}

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const StatusIcon = statusConfig[task.status]?.icon || Hourglass

  return (
    <Link
      to={`/tasks/${task.id}`}
      className="group block rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md dark:border-gray-800 dark:bg-surface-dark"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className={cn('rounded-lg p-2', statusConfig[task.status]?.color)}>
            <StatusIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
            {task.description && (
              <p className="mt-0.5 line-clamp-1 text-sm text-gray-500">{task.description}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span className="rounded-md bg-gray-100 px-2 py-0.5 dark:bg-gray-800">
                {task.category}
              </span>
              <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', priorityColors[task.priority])}>
                {task.priority}
              </span>
              {(task.reminderDate || task.reminderTime) && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {task.reminderDate}{task.reminderTime ? ` ${task.reminderTime}` : ''}
                </span>
              )}
              {task.proofRequired && (
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Proof
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
