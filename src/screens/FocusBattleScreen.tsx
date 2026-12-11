import { useState } from 'react'
import { battleRivals, isBattleRivalId } from '../domain/battleRivals'
import { durationMs, kindLabels } from '../domain/pomodoro'
import type { AppState } from '../domain/pomodoro'
import { formatTimerTime, primaryTimerAction, skipBreakAction, useTimerRemaining } from '../timerReadout'
import { Button } from '../ui'
import type { Dispatch } from '../usePomodoro'
import { BattleStage } from './BattleStage'
import type { BattleScene, BattleVictory } from './BattleStage'
import { CancelDialog, FocusTimeModePicker, TaskPicker } from './TimerControls'
import styles from './FocusBattleScreen.module.css'

const deadlineWindowMs = 10_000

interface FocusBattleProps {
  state: AppState
  dispatch: Dispatch
  visible: boolean
  selectedTask: string | null
  selectTask: (id: string | null) => void
  showReward?: () => void
  victory: BattleVictory | null
  onVictoryPresented: (id: string) => void
}

export default function FocusBattleScreen({
  state, dispatch, visible, selectedTask, selectTask, showReward, victory, onVictoryPresented,
}: FocusBattleProps) {
  const { timer, cycle, settings, tasks, history } = state
  const [cancelId, setCancelId] = useState<string | null>(null)
  const kind = timer?.kind ?? cycle.kind
  const isBreak = kind !== 'FOCUS'
  const paused = timer?.status === 'PAUSED'
  const sessionStatus = paused ? '일시정지' : timer ? kindLabels[kind] + ' 중' : isBreak ? kindLabels[kind] + ' 대기' : '준비됨'
  const primaryLabel = paused ? '계속하기' : timer ? '일시정지' : kindLabels[kind] + ' 시작'
  const duration = timer?.plannedMs ?? durationMs(settings, kind)
  const left = useTimerRemaining(timer, duration, visible)
  const { text, minutes, seconds } = formatTimerTime(left)
  const elapsed = duration - left
  const pressure = Math.max(0, Math.min(1, 1 - left / deadlineWindowMs))
  const scene: BattleScene = victory ? 'victory' : isBreak ? 'rest'
    : !timer ? 'entrance' : left <= deadlineWindowMs ? 'deadline' : 'study'
  const sessionRival = victory ? history[0]?.battleRival : timer?.battleRival
  const rival = sessionRival ?? settings.battleRival
  const canPickTask = !timer && !isBreak && tasks.some((task) => !task.done && !task.archived)

  return (
    <section className={styles.screen} aria-labelledby="battle-heading">
      <div className={styles.layout}>
        <header className={styles.header}>
          <h1 id="battle-heading">집중 배틀</h1>
          <a href="#timer" className={styles.back}>기본 타이머</a>
        </header>

        <div className={styles.readout}>
          <p className={styles.status} role="status">
            {victory ? <><strong>완주 · 승리</strong><span> · {sessionStatus}</span></> : sessionStatus}
          </p>
          <div className={styles.time} data-wide={minutes > 99} role="timer" aria-label={`남은 시간 ${minutes}분 ${seconds}초`}>
            {text}
          </div>
          {timer?.taskTitle ? <p className={styles.task}>{timer.taskTitle}</p> : null}
          {!timer && !isBreak ? (
            <div className={styles.pickers}>
              <FocusTimeModePicker settings={settings}
                onSelect={(focusTimeMode) => void dispatch({ type: 'settings', change: { focusTimeMode } })} />
              <label className="focus-time-mode">
                <span>라이벌</span>
                <select value={settings.battleRival} onChange={(event) => {
                  const battleRival = event.currentTarget.value
                  if (isBattleRivalId(battleRival)) void dispatch({ type: 'settings', change: { battleRival } })
                }}>
                  {Object.entries(battleRivals).map(([id, { label }]) => <option value={id} key={id}>{label}</option>)}
                </select>
              </label>
            </div>
          ) : null}
          {canPickTask ? (
            <div className={styles.taskPicker}>
              <TaskPicker tasks={tasks} selected={selectedTask} onSelect={selectTask} />
            </div>
          ) : null}
        </div>

        <BattleStage scene={scene} rival={rival} moving={visible && !paused}
          putOnGlasses={scene === 'study' && elapsed < 1_000}
          pressure={pressure} victory={victory} onVictoryPresented={onVictoryPresented} />

        <div className={styles.controls}>
          <Button variant="filled" className={styles.primary}
            onClick={() => void dispatch(primaryTimerAction(timer, kind, selectedTask))}>
            {primaryLabel}
          </Button>
          <div className={styles.secondaryActions}>
            {isBreak ? (
              <Button className={styles.secondary}
                onClick={() => void dispatch(skipBreakAction(timer, kind, selectedTask))}>휴식 건너뛰기</Button>
            ) : null}
            {timer ? <Button className={styles.secondary} onClick={() => setCancelId(timer.id)}>취소</Button> : null}
            {showReward ? <Button className={styles.secondary} onClick={showReward}>받은 캡슐 보기</Button> : null}
          </div>
        </div>
      </div>

      {timer && cancelId === timer.id ? (
        <CancelDialog key={timer.id} onDismiss={() => setCancelId(null)} onConfirm={async (reason) => {
          const saved = await dispatch({ type: 'cancel', target: timer, taskId: selectedTask, reason })
          if (saved) setCancelId(null)
        }} />
      ) : null}
    </section>
  )
}
