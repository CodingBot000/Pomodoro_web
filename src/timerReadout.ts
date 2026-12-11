import { useEffect, useState } from 'react'
import { MINUTE, remainingMs } from './domain/pomodoro'
import type { Action, ActiveTimer, TimerKind } from './domain/pomodoro'

export function useTimerRemaining(timer: ActiveTimer | null, duration: number, visible: boolean) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (timer?.status !== 'RUNNING' || !visible) return
    const running = timer
    let timeout: number

    function tick() {
      const time = Date.now()
      setNow(time)
      const left = remainingMs(running, time)
      if (left > 0) timeout = window.setTimeout(tick, left % 1_000 || 1_000)
    }

    tick()
    return () => window.clearTimeout(timeout)
  }, [timer, visible])

  return timer ? remainingMs(timer, now) : duration
}

export function formatTimerTime(left: number) {
  const totalSeconds = Math.ceil(left / 1_000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const text = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0')
  return { text, minutes, seconds }
}

export function formatDurationLabel(ms: number, showSeconds = ms > 0 && ms < MINUTE) {
  return showSeconds ? Math.floor(ms / 1_000) + '초' : Math.floor(ms / MINUTE) + '분'
}

export function primaryTimerAction(timer: ActiveTimer | null, kind: TimerKind, taskId: string | null): Action {
  if (!timer) return { type: 'start', kind, taskId }
  return { type: timer.status === 'PAUSED' ? 'resume' : 'pause', target: timer, taskId }
}

export function skipBreakAction(timer: ActiveTimer | null, kind: TimerKind, taskId: string | null): Action {
  return timer
    ? { type: 'cancel', target: timer, taskId, reason: '휴식 건너뛰기' }
    : { type: 'skipBreak', kind }
}
