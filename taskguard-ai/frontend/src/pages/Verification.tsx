import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Camera, CheckCircle2, XCircle, Loader2, ImageIcon,
  ArrowLeft, Clock, RefreshCw, FileText,
} from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import toast from 'react-hot-toast'
import { verificationService, type VerificationResult } from '@/services/verification'
import { useNotifications } from '@/context/NotificationContext'
import type { Task } from '@/types'

const MAX_SIZE = 10 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

export function Verification() {
  const { taskId: pathTaskId } = useParams()
  const [searchParams] = useSearchParams()
  const taskId = pathTaskId || searchParams.get('taskId')
  const navigate = useNavigate()
  const { stopAlarm } = useNotifications()

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [task, setTask] = useState<Task | null>(null)
  const [history, setHistory] = useState<VerificationResult[]>([])
  const [fetchingTask, setFetchingTask] = useState(!!taskId)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (taskId) {
      setFetchingTask(true)
      Promise.all([
        verificationService.getTask(taskId),
        verificationService.getHistory(taskId),
      ])
        .then(([t, h]) => {
          setTask(t)
          setHistory(h)
        })
        .catch(() => toast.error('Failed to load task'))
        .finally(() => setFetchingTask(false))
    }
  }, [taskId])

  const validateFile = useCallback((selected: File): boolean => {
    if (!ACCEPTED_TYPES.includes(selected.type.toLowerCase())) {
      toast.error('Only JPG, JPEG, PNG, and WEBP files are allowed')
      return false
    }
    if (selected.size > MAX_SIZE) {
      toast.error('File size must be under 10MB')
      return false
    }
    return true
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected && validateFile(selected)) {
      setFile(selected)
      setPreview(URL.createObjectURL(selected))
      setResult(null)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files?.[0]
    if (dropped && validateFile(dropped)) {
      setFile(dropped)
      setPreview(URL.createObjectURL(dropped))
      setResult(null)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleVerify = async () => {
    if (!file || !taskId) return
    setLoading(true)
    try {
      const response = await verificationService.uploadProof(taskId, file)
      setResult(response.verification)
      if (response.verification.verified) {
        stopAlarm()
        toast.success(response.message)
        setTask((prev) => prev ? { ...prev, status: 'completed' } : prev)
      } else {
        toast.error(response.message)
      }
      const h = await verificationService.getHistory(taskId)
      setHistory(h)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const resetUpload = () => {
    setFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setResult(null)
  }

  if (fetchingTask) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!taskId) {
    return (
      <EmptyState
        icon={Camera}
        title="Select a Task"
        description="Go to your tasks and select one requiring proof to verify it."
        action={
          <button
            onClick={() => navigate('/tasks')}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white"
          >
            View Tasks
          </button>
        }
      />
    )
  }

  const isAlreadyCompleted = task?.status === 'completed'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/tasks/${taskId}`)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Verification</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {task ? `Upload proof for "${task.title}"` : 'Upload proof image for verification'}
          </p>
        </div>
      </div>

      {task && (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-surface-dark">
          <div className={`rounded-lg p-2 ${
            task.status === 'completed'
              ? 'bg-green-100 text-green-600 dark:bg-green-900/30'
              : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30'
          }`}>
            {task.status === 'completed' ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-white">{task.title}</p>
            <p className="text-xs text-gray-500 capitalize">Status: {task.status}</p>
          </div>
        </div>
      )}

      {!isAlreadyCompleted ? (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragOver(false)}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              dragOver
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : preview
                  ? 'border-gray-300 dark:border-gray-700'
                  : 'border-gray-300 hover:border-primary-400 dark:border-gray-700 dark:hover:border-primary-600'
            } ${preview ? '' : 'bg-white dark:bg-surface-dark'}`}
          >
            {preview ? (
              <div className="space-y-4">
                <img
                  src={preview}
                  alt="Proof preview"
                  className="mx-auto max-h-64 rounded-lg object-contain"
                />
                {file && (
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                    <FileText className="h-4 w-4" />
                    <span>{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
                  </div>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); resetUpload() }}
                  className="text-sm text-gray-500 underline hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Remove and re-upload
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30">
                  <ImageIcon className="h-8 w-8 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Drop an image here, or click to browse
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Supports JPG, JPEG, PNG, WEBP up to 10MB
                  </p>
                </div>
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          <button
            onClick={handleVerify}
            disabled={!file || loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying Proof with Gemini AI...
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                Verify Proof
              </>
            )}
          </button>
        </>
      ) : (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center dark:border-green-800 dark:bg-green-900/20">
          <CheckCircle2 className="mx-auto h-8 w-8 text-green-600" />
          <p className="mt-2 font-medium text-green-800 dark:text-green-300">Task already completed</p>
          <p className="text-sm text-green-700 dark:text-green-400">This task has been verified and completed.</p>
        </div>
      )}

      {result && (
        <div className={`rounded-xl border p-4 ${
          result.verified
            ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
            : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
        }`}>
          <div className="flex items-start gap-3">
            {result.verified ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
            ) : (
              <XCircle className="h-6 w-6 shrink-0 text-red-600" />
            )}
            <div>
              <p className={`font-medium ${result.verified ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                {result.verified ? 'Verification Successful' : 'Verification Failed'}
              </p>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{result.aiResponse}</p>
              {result.confidence > 0 && (
                <p className="mt-1 text-xs text-gray-500">
                  Confidence: {(result.confidence * 100).toFixed(0)}%
                </p>
              )}
              {!result.verified && (
                <button
                  onClick={resetUpload}
                  className="mt-3 flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-500"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try again with a different image
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Verification History</h2>
          {history.map((v) => (
            <div key={v.id} className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-surface-dark">
              <div className={`rounded-lg p-2 ${
                v.verified
                  ? 'bg-green-100 text-green-600 dark:bg-green-900/30'
                  : 'bg-red-100 text-red-600 dark:bg-red-900/30'
              }`}>
                {v.verified ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {v.verified ? 'Verified' : 'Failed'} - {(v.confidence * 100).toFixed(0)}% confidence
                  </p>
                  <span className="text-xs text-gray-500">
                    {new Date(v.createdAt).toLocaleDateString()} {new Date(v.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-gray-500">{v.aiResponse}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
