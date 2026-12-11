import { useEffect, useId, useRef, useState } from 'react'
import { compareTasks, focusDurationMs, focusTimeModes, isFocusTimeMode } from '../domain/pomodoro'
import type { FocusTimeMode, Settings, Task } from '../domain/pomodoro'
import { formatDurationLabel } from '../timerReadout'
import { Button, Field, Modal } from '../ui'

export function FocusTimeModePicker({ settings, onSelect }: {
  settings: Settings
  onSelect: (mode: FocusTimeMode) => void
}) {
  return (
    <label className="focus-time-mode">
      <span>시간 모드</span>
      <select value={settings.focusTimeMode} onChange={(event) => {
        const mode = event.currentTarget.value
        if (isFocusTimeMode(mode)) onSelect(mode)
      }}>
        {focusTimeModes.map(({ id, label }) => (
          <option value={id} key={id}>{label} · {formatDurationLabel(focusDurationMs(settings, id))}</option>
        ))}
      </select>
    </label>
  )
}

export function CancelDialog({ onDismiss, onConfirm }: {
  onDismiss: () => void
  onConfirm: (reason: string) => Promise<void>
}) {
  const [reason, setReason] = useState('')
  return (
    <Modal title="타이머를 취소할까요?" onDismiss={onDismiss}>
      <form onSubmit={(event) => {
        event.preventDefault()
        void onConfirm(reason)
      }}>
        <div className="modal-body">
          <p>취소한 세션은 집중 통계에 포함되지 않습니다.</p>
          <Field label="취소 이유 (선택)" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={200} multiline rows={2} />
        </div>
        <div className="modal-actions">
          <Button onClick={onDismiss}>계속하기</Button>
          <Button type="submit">취소하기</Button>
        </div>
      </form>
    </Modal>
  )
}

export function TaskPicker({ tasks, selected, onSelect }: {
  tasks: Task[]
  selected: string | null
  onSelect: (id: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const optionsId = useId()
  const eligible = tasks.filter((task) => !task.archived && !task.done).sort(compareTasks)
  const label = eligible.find((task) => task.id === selected)?.title ?? '할 일 선택'

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function choose(id: string | null) {
    onSelect(id)
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div className="task-picker" ref={ref}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button className="button button--text task-picker-trigger" type="button" aria-expanded={open}
        aria-controls={optionsId} ref={trigger} onClick={() => setOpen(!open)}>
        {label}
      </button>
      <div id={optionsId} className="task-menu" role="group" aria-label="할 일 선택" hidden={!open}>
        <button type="button" onClick={() => choose(null)}>선택 안 함</button>
        {eligible.map((task) => <button type="button" key={task.id} onClick={() => choose(task.id)}>{task.title}</button>)}
      </div>
    </div>
  )
}
