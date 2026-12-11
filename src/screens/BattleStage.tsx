import { useEffect, useState } from 'react'
import type { CSSProperties, ImgHTMLAttributes } from 'react'
import { battleRivals } from '../domain/battleRivals'
import type { BattleRivalId } from '../domain/battleRivals'
import { asset } from '../ui'
import styles from './BattleStage.module.css'

export type BattleScene = 'entrance' | 'study' | 'deadline' | 'victory' | 'rest'

export interface BattleVictory {
  sessionId: string
  pending: boolean
  visible: boolean
}

const dragonArt = {
  entrance: 'dragon-roar',
  study: 'dragon-study',
  deadline: 'dragon-body',
  notebook: 'study-notebook',
  pencil: 'study-pencil',
  fret: 'desk-action',
  stamp: 'stamp-hand',
}

function rivalArt(rival: BattleRivalId) {
  if (rival === 'dragon') return dragonArt
  const folder = 'rivals/' + rival + '/'
  return {
    entrance: folder + 'entrance',
    study: folder + 'study',
    deadline: folder + 'deadline',
    notebook: 'shared-notebook',
    pencil: folder + 'pen',
    fret: folder + 'fret',
    stamp: folder + 'stamp',
  }
}

const stampDurationMs = 1_020
// Horizontal midpoint of each rubber stamp base inside its trimmed sprite.
const stampAnchors: Record<BattleRivalId, number> = {
  dragon: 43, tiger: 60, golem: 33, girl: 37, boy: 42, senior: 70, 'job-seeker': 73, examinee: 63,
}

function layerUrl(name: string) {
  return asset('art/focus-battle/' + name + '.webp')
}

type LayerProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & { name: string }

function Layer({ name, className = '', ...props }: LayerProps) {
  return <img className={styles.layer + ' ' + className} src={layerUrl(name)} alt="" draggable={false} {...props} />
}

interface StageProps {
  scene: BattleScene
  rival: BattleRivalId
  moving: boolean
  putOnGlasses: boolean
  pressure: number
  victory: BattleVictory | null
  onVictoryPresented: (id: string) => void
}

export function BattleStage({ scene, rival, moving, putOnGlasses, pressure, victory, onVictoryPresented }: StageProps) {
  useEffect(() => {
    const art = rivalArt(rival)
    const studyArt = ['study-background', 'desk-front', art.study, art.notebook, art.pencil, 'study-mug']
    if (rival === 'dragon') studyArt.push('round-glasses')
    const endArt = [art.deadline, art.fret, 'sweat-drops', 'stamp-card', art.stamp, 'stamp-mark']
    const next = scene === 'entrance' ? studyArt : scene === 'study' || scene === 'deadline' ? endArt : []
    for (const name of next) {
      const image = new Image()
      image.fetchPriority = 'low'
      image.src = layerUrl(name)
    }
  }, [scene, rival])

  const art = rivalArt(rival)
  const label = battleRivals[rival]
  const sceneLabel = scene === 'victory' ? label.label + '의 완주 도장'
    : scene === 'rest' ? '찻잔이 놓인 책상에서 쉬는 ' + label.label : label[scene]
  const deadline = scene === 'deadline'
  const isDragon = rival === 'dragon'
  const stageStyle = {
    '--pressure': pressure,
    '--stamp-duration': stampDurationMs + 'ms',
    '--stamp-x': -stampAnchors[rival] + '%',
  } as CSSProperties

  return (
    <div className={styles.stage} role="img" aria-label={sceneLabel} data-rival={rival} data-scene={scene} data-moving={moving} style={stageStyle}>
      <Layer name={scene === 'entrance' ? 'arrival-background' : 'study-background'} className={styles.background} />
      {scene === 'entrance' ? (
        <EntranceRival key={rival} entrance={art.entrance} />
      ) : (
        <>
          <SeatedRival key={rival + ':' + scene} body={deadline ? art.deadline : art.study}
            isDragon={isDragon} deadline={deadline} putOnGlasses={putOnGlasses} />
          <Layer name="desk-front" className={styles.desk} />
          {deadline ? (
            <Layer name={art.fret} className={isDragon ? styles.deadlineAction : styles.rivalFret} />
          ) : (
            <>
              <Layer name="study-mug" className={styles.mug} />
              {victory ? (
                <VictoryLayers key={victory.sessionId + rival} victory={victory} stamp={art.stamp} onPresented={onVictoryPresented} />
              ) : scene === 'study' ? (
                <>
                  <Layer name={art.notebook} className={isDragon ? styles.notebook : styles.sharedNotebook} />
                  <Layer name={art.pencil} className={styles.pencil} />
                </>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  )
}

function EntranceRival({ entrance }: { entrance: string }) {
  const [ready, setReady] = useState(false)
  return <Layer name={entrance} className={styles.roar} data-ready={ready} onLoad={() => setReady(true)} />
}

function SeatedRival({ body, isDragon, deadline, putOnGlasses }: {
  body: string; isDragon: boolean; deadline: boolean; putOnGlasses: boolean
}) {
  const [wear] = useState(putOnGlasses)
  const [glassesReady, setGlassesReady] = useState(false)

  return (
    <div className={styles.actor}>
      <Layer name={body} className={deadline ? styles.anxious : styles.body} />
      {deadline ? <Layer name="sweat-drops" className={styles.sweat} /> : isDragon ? (
        <Layer name="round-glasses" className={styles.glasses}
          data-wear={wear && glassesReady} onLoad={() => setGlassesReady(true)} />
      ) : null}
    </div>
  )
}

function VictoryLayers({ victory, stamp, onPresented }: { victory: BattleVictory; stamp: string; onPresented: (id: string) => void }) {
  const { sessionId, pending, visible } = victory
  const [handReady, setHandReady] = useState(false)
  const [markReady, setMarkReady] = useState(false)
  const ready = handReady && markReady
  const animate = pending && visible && ready

  useEffect(() => {
    if (!pending || !visible) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Give the image time to render, but keep the shared reward reachable if an asset fails to arrive.
    const delay = reduceMotion ? 0 : ready ? stampDurationMs + 100 : 2_800
    const timeout = window.setTimeout(() => onPresented(sessionId), delay)
    return () => window.clearTimeout(timeout)
  }, [pending, visible, ready, onPresented, sessionId])

  return (
    <div className={styles.victory} data-pending={pending} data-animate={animate}>
      <Layer name="stamp-card" className={styles.card} />
      <Layer name="stamp-mark" className={styles.ink} onLoad={() => setMarkReady(true)} />
      <Layer name={stamp} className={styles.stamp} onLoad={() => setHandReady(true)}
        onAnimationEnd={() => { if (animate) onPresented(sessionId) }} />
    </div>
  )
}
