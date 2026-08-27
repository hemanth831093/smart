import { useNavigate } from 'react-router-dom'
import { BellOff, AlertTriangle, Upload } from 'lucide-react'
import { useNotifications } from '@/context/NotificationContext'

export function AlarmBanner() {
  const navigate = useNavigate()
  const { isAlarmActive, activeAlarmTaskId, stopAlarm } = useNotifications()

  if (!isAlarmActive) return null

  const handleUploadProofClick = () => {
    if (activeAlarmTaskId) {
      navigate(`/verification/${activeAlarmTaskId}`)
    } else {
      navigate('/verification')
    }
  }

  return (
    <div className="relative z-50 animate-pulse bg-gradient-to-r from-red-600 via-red-500 to-red-600 px-4 py-3 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-white/20 p-1.5">
            <AlertTriangle className="h-5 w-5 animate-bounce text-yellow-300" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide">
              🚨 Task Reminder
            </p>
            <p className="text-xs text-red-100">
              A scheduled reminder is ringing. Upload proof to complete task or stop alarm.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleUploadProofClick}
            className="flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2 text-sm font-bold text-gray-900 shadow transition-all hover:bg-yellow-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-yellow-300"
          >
            <Upload className="h-4 w-4" />
            Upload Proof
          </button>
          <button
            onClick={stopAlarm}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-red-600 shadow transition-all hover:bg-red-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-white"
          >
            <BellOff className="h-4 w-4" />
            Stop Alarm
          </button>
        </div>
      </div>
    </div>
  )
}
