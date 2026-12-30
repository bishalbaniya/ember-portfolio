import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from 'react'
import { useNavigate } from 'react-router'
import { sections, type Section, portfolio } from './data/portfolio'
import { motion, current, update, useBox } from './state'
import { slide, choose, overBox, target, freshBox } from './controls'
import { artwork } from './scene/print'

const Scene = lazy(() => import('./scene/Scene'))
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    update({ fallback: true })
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}
function Fallback() {
  const frame = useRef<HTMLDivElement>(null)
  const { phase, visited } = useBox()
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 660
    canvas.height = 400
    const context = canvas.getContext('2d')!
    context.imageSmoothingQuality = 'high'
    context.drawImage(artwork(), 0, 0, 660, 400)
    frame.current?.replaceChildren(canvas)
  }, [])
  const opened = !['closed', 'closing'].includes(phase)
  return (
    <div className={'flat ' + (opened ? 'spread' : '')}>
      <div className="flat-tray">
        {sections.map((s) => (
          <div key={s.id} data-id={s.id} style={{ color: visited.includes(s.id) ? '#312822' : s.color }}>
            {s.mark}
          </div>
        ))}
      </div>
      <div ref={frame} className="flat-cover" />
    </div>
  )
}
function Interaction({ select }: { select: (id: Section) => void }) {
  const drag = useRef<{
    x: number
    y: number
    start: number
    id: number
    match?: Section
    inside: boolean
  } | null>(null)
  function identify(e: PointerEvent) {
    return current().fallback
      ? ((e.target as HTMLElement).closest<HTMLElement>('[data-id]')?.dataset.id as Section | undefined)
      : target(e.clientX, e.clientY)
  }
  function inside(e: PointerEvent) {
    return current().fallback
      ? !!(e.target as HTMLElement).closest('.flat')
      : !!overBox(e.clientX, e.clientY)
  }
  function down(e: PointerEvent) {
    const { phase } = current()
    if (!e.isPrimary || e.button !== 0 || !['open', 'closed'].includes(phase)) return
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      start: motion.open,
      id: e.pointerId,
      match: identify(e),
      inside: inside(e),
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const { phase } = current()
    const d = drag.current
    if (d && d.id === e.pointerId) {
      const delta = d.x - e.clientX + (e.clientY - d.y) * 0.4
      if (Math.abs(delta) > 7 || phase === 'dragging') {
        if (phase !== 'dragging') update({ phase: 'dragging', hover: undefined })
        motion.open = Math.max(0, Math.min(1, d.start + delta / motion.slide))
        motion.draw()
      }
      return
    }
    if (e.pointerType === 'touch') return
    const match = phase === 'open' ? identify(e) : undefined
    e.currentTarget.style.cursor = match ? 'pointer' : inside(e) ? 'grab' : 'default'
    if (current().hover !== match) update({ hover: match })
  }
  function up(e: PointerEvent) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (current().phase === 'dragging') {
      const delta = d.x - e.clientX + (e.clientY - d.y) * 0.4
      slide(
        e.type === 'pointercancel' ? !!d.start : Math.abs(delta) > 32 ? delta > 0 : motion.open > 0.5,
      )
    } else if (d.match && d.start && e.type !== 'pointercancel') select(d.match)
    else if (d.inside && e.type !== 'pointercancel') slide(!d.start)
  }
  const fallback = useBox((s) => s.fallback)
  return (
    <div
      className="interaction"
      aria-hidden
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => update({ hover: undefined })}
    >
      {fallback && <Fallback />}
    </div>
  )
}
export default function Home() {
  const { phase, hover, ready, fallback, visited } = useBox()
  const navigate = useNavigate()
  const [reset, setReset] = useState(false)
  const enabled = ready || fallback
  const opened = phase === 'open' || phase === 'returning'
  const idle = phase === 'closed' || phase === 'open'
  const busy = !['closed', 'open', 'opening', 'closing', 'dragging', 'returning'].includes(phase)
  const select = (id: Section) => choose(id, () => navigate('/' + id))
  useEffect(() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      if (!gl) update({ fallback: true })
      else gl.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      update({ fallback: true })
    }
  }, [])
  useEffect(() => {
    if (reset) {
      const timer = setTimeout(() => setReset(false), 1400)
      return () => clearTimeout(timer)
    }
  }, [reset])
  return (
    <main tabIndex={-1} className={'home ' + (busy ? 'busy' : '')} aria-label="Interactive matchbox">
      <div className="stage" aria-hidden>
        {!fallback && (
          <Boundary>
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </Boundary>
        )}
      </div>
      {!enabled ? (
        <div className="loading" role="status">
          Loading matchbox
        </div>
      ) : (
        <>
          {!busy && <Interaction select={select} />}
          <div className="register" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className={'hint ' + (opened ? 'choices' : '')} aria-label="Matchbox controls">
            {opened ? (
              <>
                {sections.map((s) => (
                  <button
                    key={s.id}
                    disabled={!idle}
                    className={hover === s.id ? 'highlight' : ''}
                    onPointerEnter={() => update({ hover: s.id })}
                    onPointerLeave={() => update({ hover: undefined })}
                    onFocus={() => update({ hover: s.id })}
                    onBlur={() => update({ hover: undefined })}
                    onClick={() => select(s.id)}
                  >
                    <i style={{ backgroundColor: s.color }} />
                    {s.label}
                    {visited.includes(s.id) && <span className="sr"> (visited)</span>}
                  </button>
                ))}
                <button
                  aria-label="Close matchbox"
                  disabled={!idle}
                  onClick={(e) => slide(false, !e.detail)}
                  className="closebox"
                >
                  ×
                </button>
              </>
            ) : (
              <button className="opener" disabled={!idle} onClick={(e) => slide(true, !e.detail)}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden
                >
                  <path d="M1 12h22m-5-5 5 5-5 5M6 7l-5 5 5 5" />
                </svg>
                <span className="mouse">Click or drag to open</span>
                <span className="touch">Tap or swipe to open</span>
              </button>
            )}
          </div>
          <footer>
            <div>
              <span className="burst" aria-hidden>
                ✳
              </span>
              {portfolio.tagline}
            </div>
            <button
              disabled={!idle}
              onClick={() => {
                freshBox()
                setReset(true)
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden
              >
                <path d="M3 11a9 9 0 1 1 2 7M3 4v7h7" />
              </svg>
              <span aria-live="polite">{reset ? 'Box reset' : 'Fresh box'}</span>
            </button>
          </footer>
        </>
      )}
    </main>
  )
}
