import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { sections, sectionFor, portfolio } from './data/portfolio'
import { useBox, update, save, current, motion } from './state'
import { setSound } from './audio'
import { freshBox, cancel, backToTray } from './controls'
import Home from './Home'
import Page from './pages/Page'

function Header({ page, reset }: { page: boolean; reset: () => void }) {
  const menu = useRef<HTMLDialogElement>(null)
  const { sound: on, skip, reduce, phase } = useBox()
  const enabled = ['open', 'closed', 'active'].includes(phase)
  return (
    <header
      className={
        enabled || ['returning', 'opening', 'closing', 'dragging'].includes(phase) ? '' : 'hide'
      }
    >
      <Link
        className="brand"
        aria-label="STRIKE, return to a fresh box"
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
          e.preventDefault()
          if (enabled) reset()
        }}
      >
        <img src="/flame.svg" alt="" />
        STRIKE<span>.</span>
      </Link>
      <div className="tools">
        {page ? (
          <Link to="/" className="return">
            <span>←</span> Back to box
          </Link>
        ) : (
          <button
            className={'sound ' + (on ? 'on' : '')}
            disabled={!enabled}
            aria-pressed={on}
            onClick={() => {
              setSound(!on)
            }}
          >
            <span aria-hidden>
              {[7, 15, 10, 20, 13, 6].map((v, i) => (
                <i key={i} style={{ height: v, animationDelay: -i * 0.18 + 's' }} />
              ))}
            </span>{' '}
            Sound {on ? 'on' : 'off'}
          </button>
        )}
        <button
          className="menu"
          disabled={!enabled}
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu <i />
        </button>
      </div>
      <dialog
        ref={menu}
        aria-label="Direct navigation"
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close()
        }}
      >
        <div className="menuBody">
          <div className="menuTop">
            Direct navigation
            <button aria-label="Close menu" onClick={() => menu.current?.close()}>
              ×
            </button>
          </div>
          <nav>
            {[{ id: '', label: 'Matchbox', color: '#23211f' }, ...sections].map((s, i) => (
              <Link key={s.id} to={'/' + s.id} onClick={() => menu.current?.close()}>
                <small style={{ color: s.color }}>0{i}</small>
                {s.label}
              </Link>
            ))}
          </nav>
          <label>
            <input
              type="checkbox"
              checked={skip || reduce}
              disabled={reduce}
              onChange={() => {
                update({ skip: !skip })
                save('skip', String(!skip))
              }}
            />{' '}
            Skip cinematic transitions
          </label>
        </div>
      </dialog>
    </header>
  )
}
export default function App() {
  const { pathname } = useLocation(),
    navigate = useNavigate()
  const route = sectionFor(pathname)
  const { phase, selected } = useBox()
  const prev = useRef(route)
  const resetRequested = useRef(false)
  const [loaded, setLoaded] = useState(!route)
  const page =
    route ??
    (['transitioning', 'returning'].includes(phase)
      ? sections.find((s) => s.id === selected)
      : undefined)
  useLayoutEffect(() => {
    if (!route && pathname !== '/') {
      navigate('/', { replace: true })
      return
    }
    const from = prev.current
    prev.current = route
    cancel()
    window.scrollTo(0, 0)
    document.title =
      (route ? route.label + ' — ' : '') + 'STRIKE. — ' + portfolio.name + ', ' + portfolio.role
    if (route) {
      current().visit(route.id)
      update({ phase: 'active', hover: undefined, selected: route.id })
      document.querySelector<HTMLElement>('.page')?.focus({ preventScroll: true })
    } else if (from) {
      setLoaded(true)
      if (resetRequested.current) freshBox()
      else backToTray()
      resetRequested.current = false
    }
    return cancel
  }, [pathname])
  useLayoutEffect(() => {
    if (
      phase === 'open' &&
      selected === undefined &&
      document.activeElement === document.body &&
      motion.open === 1
    ) {
      document.querySelector<HTMLElement>('.home')?.focus({ preventScroll: true })
    }
  }, [phase, selected])
  return (
    <>
      <Header
        page={!!route}
        reset={() => {
          if (route) {
            resetRequested.current = true
            navigate('/')
          } else freshBox()
        }}
      />
      {page && <Page key={page.id} id={page.id} pending={!route} />}
      {loaded && (
        <div hidden={!!route} inert={!!route || phase === 'transitioning'}>
          <Home />
        </div>
      )}
    </>
  )
}
