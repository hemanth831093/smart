// Web Audio API Alarm Synthesizer for TaskGuard AI

let audioCtx: AudioContext | null = null
let alarmIntervalId: ReturnType<typeof setInterval> | null = null
let activeAlarmNotifId: string | null = null
const activeNodes: Set<{ osc: OscillatorNode; gain: GainNode }> = new Set()

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  return audioCtx
}

// Auto-unlock AudioContext on first user gesture
if (typeof window !== 'undefined') {
  const unlockEvents = ['click', 'keydown', 'touchstart']
  const unlock = () => {
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // ignore resume errors
      })
    }
    unlockEvents.forEach((evt) => window.removeEventListener(evt, unlock))
  }
  unlockEvents.forEach((evt) => window.addEventListener(evt, unlock, { once: true }))
}

export function unlockAudioContext(): Promise<void> {
  const ctx = getAudioContext()
  if (!ctx) return Promise.resolve()
  if (ctx.state === 'suspended') {
    return ctx.resume().catch((err) => {
      console.warn('AudioContext resume failed:', err)
    })
  }
  return Promise.resolve()
}

export function isAlarmPlaying(): boolean {
  return alarmIntervalId !== null || activeAlarmNotifId !== null
}

export function getActiveAlarmNotifId(): string | null {
  return activeAlarmNotifId
}

export function stopReminderAlarm(): void {
  // 1. Clear interval timer immediately
  if (alarmIntervalId !== null) {
    clearInterval(alarmIntervalId)
    alarmIntervalId = null
  }

  // 2. Immediately stop all running oscillator & gain nodes
  activeNodes.forEach(({ osc, gain }) => {
    try {
      osc.stop()
      osc.disconnect()
      gain.disconnect()
    } catch {
      // ignore node stop errors if already finished
    }
  })
  activeNodes.clear()

  // 3. Reset active notification ID
  activeAlarmNotifId = null
}

export function startReminderAlarm(notifId?: string): void {
  const id = notifId || 'alarm_active'

  // If this exact alarm is already playing, do not restart
  if (activeAlarmNotifId === id && alarmIntervalId !== null) {
    return
  }

  // Stop any currently playing alarm before starting a new one
  stopReminderAlarm()
  activeAlarmNotifId = id

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const runLoop = () => {
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => playAlarmBurst(ctx))
          .catch((err) => {
            console.warn('Reminder alarm audio blocked by browser policy:', err)
          })
      } else {
        playAlarmBurst(ctx)
      }
    }

    // Play first burst immediately
    runLoop()

    // Repeat 3-beep burst every 1.4 seconds until stopReminderAlarm() is called
    alarmIntervalId = setInterval(runLoop, 1400)
  } catch (err) {
    console.warn('Failed to start reminder alarm:', err)
  }
}

function playAlarmBurst(ctx: AudioContext): void {
  const now = ctx.currentTime

  // 3-Beep Burst Pattern: BEEP (0s) - BEEP (0.16s) - BEEP (0.32s) at 900 Hz
  const beeps = [0, 0.16, 0.32]

  beeps.forEach((offset) => {
    const startTime = now + offset
    const endTime = startTime + 0.1

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'square' // Square wave for sharp alarm tone
    osc.frequency.setValueAtTime(900, startTime)

    gain.gain.setValueAtTime(0.25, startTime)
    gain.gain.exponentialRampToValueAtTime(0.001, endTime)

    osc.connect(gain)
    gain.connect(ctx.destination)

    const nodeRef = { osc, gain }
    activeNodes.add(nodeRef)

    osc.start(startTime)
    osc.stop(endTime)

    osc.onended = () => {
      activeNodes.delete(nodeRef)
    }
  })
}
