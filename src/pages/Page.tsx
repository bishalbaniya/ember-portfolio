import {
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { Link } from 'react-router'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import {
  portfolio as data,
  sections,
  chapters,
  type Section,
  type Project,
  type Entry,
} from '../data/portfolio'
import { current, useBox } from '../state'
import './pages.css'

gsap.registerPlugin(Flip)
function Blank({ children }: { children: string }) {
  return <span className="blank">{children}</span>
}
function Stack({ items }: { items: string[] }) {
  return items.length ? (
    <ul className="stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  ) : (
    <Blank>Add technologies</Blank>
  )
}
function About() {
  const a = data.about
  const rows = [
    ['Background', a.background],
    ['Development interests', a.interests],
    ['Technical philosophy', a.philosophy],
    ['Outside of code', a.personal],
  ]
  return (
    <div className="bio">
      <div>
        {a.portrait ? (
          <img className="portrait" src={a.portrait} alt={data.name} />
        ) : (
          <div className="specimen" aria-hidden>
            <img src="/flame.svg" alt="" />
            <b>{data.role}</b>
          </div>
        )}
      </div>
      <div>
        <h2>{data.name}</h2>
        <p>{a.introduction || <Blank>Add a personal introduction</Blank>}</p>
        {rows.map(([title, content]) => (
          <div className="bioRow" key={title}>
            <h3>{title}</h3>
            <div>{content || <Blank>Details to come</Blank>}</div>
          </div>
        ))}
        <div className="bioRow">
          <h3>Skills & tools</h3>
          <Stack items={a.skills} />
        </div>
      </div>
    </div>
  )
}
function PrintCover({ index }: { index: number }) {
  return (
    <svg aria-hidden viewBox="0 0 640 400" className="cover">
      <rect width="640" height="400" fill="currentColor" />
      <g
        stroke="#f2e8cf"
        fill="none"
        strokeWidth="4"
        transform={'rotate(' + (-22 + index * 23) + ' 320 200)'}
      >
        {Array.from({ length: 26 }, (_, i) => (
          <ellipse
            key={i}
            cx={175 + 11 * i}
            cy={200 + Math.cos(i * 0.21) * 48}
            rx={74 + Math.sin(i * 0.12) * 60}
            ry="146"
            transform={'rotate(' + (i - 12) * 2 + ' ' + (175 + 11 * i) + ' 200)'}
          />
        ))}
      </g>
    </svg>
  )
}
function Work({ project: p, index }: { project: Project; index: number }) {
  const detailsAvailable = chapters.some((c) => p.study[c])
  const [expanded, set] = useState(false)
  const article = useRef<HTMLElement>(null),
    flip = useRef<Flip.FlipState | null>(null)
  useLayoutEffect(() => {
    if (!flip.current || !article.current) return
    const tween = Flip.from(flip.current, { duration: 0.55, ease: 'power3.inOut', scale: true })
    flip.current = null
    const details = article.current.querySelector('dl')
    const reveal = details && gsap.from(details, { opacity: 0, y: 20, duration: 0.38, delay: 0.28 })
    return () => {
      tween.kill()
      reveal?.kill()
    }
  }, [expanded])
  function toggle() {
    if (article.current && !current().reduce && !current().skip)
      flip.current = Flip.getState(article.current.querySelectorAll('.projectArt,.projectInfo'))
    set(!expanded)
  }
  return (
    <article ref={article} className={'work ' + (expanded ? 'expanded' : '')}>
      <div className="projectArt">
        {p.cover ? <img className="cover" src={p.cover} alt={p.name} /> : <PrintCover index={index} />}
      </div>
      <div className="projectInfo">
        <small>
          {p.sample ? 'Editable sample · ' : ''}
          {p.category}
        </small>
        <h2>{p.name}</h2>
        <p>{p.description}</p>
        <Stack items={p.stack} />
        <div className="projectLinks">
          {detailsAvailable && (
            <button onClick={toggle} aria-expanded={expanded} aria-controls={'study' + index}>
              {expanded ? 'Close' : 'Read'} case study <span>{expanded ? '−' : '+'}</span>
            </button>
          )}
          {p.live && <a href={p.live}>Live site ↗</a>}
          {p.github && <a href={p.github}>GitHub ↗</a>}
        </div>
      </div>
      <div id={'study' + index} hidden={!expanded}>
        {expanded && (
          <dl>
            {chapters
              .filter((c) => p.study[c])
              .map((c, i) => (
                <div key={c}>
                  <dt>
                    <small>0{i + 1}</small>
                    {c}
                  </dt>
                  <dd>{p.study[c]}</dd>
                </div>
              ))}
          </dl>
        )}
      </div>
    </article>
  )
}
function Projects() {
  if (!data.projects.length)
    return (
      <p>
        Projects will appear here when published.{' '}
        {data.contact.github && <a href={data.contact.github}>View GitHub ↗</a>}
      </p>
    )
  return data.projects.map((p, i) => <Work project={p} index={i} key={i} />)
}
function Experience() {
  const list = useRef<HTMLOListElement>(null)
  const reduce = useBox((s) => s.reduce)
  useEffect(() => {
    if (reduce || current().skip || !list.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            observer.unobserve(e.target)
          }
        }),
      { threshold: 0.06 },
    )
    for (const item of list.current.children) {
      item.classList.add('observe')
      observer.observe(item)
    }
    return () => {
      observer.disconnect()
      list.current?.querySelectorAll('li').forEach((el) => el.classList.remove('observe'))
    }
  }, [reduce])
  const samples: Entry['kind'][] = ['Employment', 'Freelance', 'Education', 'Milestone']
  return (
    <ol className="timeline" ref={list}>
      {data.timeline.length
        ? data.timeline.map((e, i) => (
            <li key={i}>
              <small>
                {e.kind} · {e.period}
              </small>
              <div>
                <h2>{e.role}</h2>
                <h3>{e.organization}</h3>
                {e.responsibilities.map((r, j) => (
                  <p key={j}>{r}</p>
                ))}
                {e.achievements.length > 0 && <h3>Achievements</h3>}
                {e.achievements.map((r, j) => (
                  <p key={j}>{r}</p>
                ))}
              </div>
            </li>
          ))
        : samples.map((s, i) => (
            <li key={s}>
              <small>0{i + 1} / Editable entry</small>
              <div>
                <h2>{s}</h2>
                <Blank>
                  {
                    [
                      'Add a role, company and dates',
                      'Add a client engagement',
                      'Add a course or qualification',
                      'Add a career highlight',
                    ][i]
                  }
                </Blank>
              </div>
            </li>
          ))}
    </ol>
  )
}
function tilt(e: PointerEvent<HTMLElement>) {
  if (current().reduce || e.pointerType === 'touch') return
  const el = e.currentTarget,
    b = el.getBoundingClientRect()
  el.style.transform =
    'perspective(900px) rotateY(' +
    ((e.clientX - b.left) / b.width - 0.5) * 10 +
    'deg) rotateX(' +
    (0.5 - (e.clientY - b.top) / b.height) * 10 +
    'deg)'
}
function Contact() {
  const c = data.contact
  const [status, set] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(c.email)
      set('Copied')
    } catch {
      set('Select the email address to copy it manually')
    }
  }
  useEffect(() => {
    if (status) {
      const t = setTimeout(() => set(''), 3000)
      return () => clearTimeout(t)
    }
  }, [status])
  const links = [
    { label: 'GitHub', url: c.github },
    { label: 'LinkedIn', url: c.linkedin },
    ...c.socials,
    { label: 'Résumé', url: c.resume },
  ].filter((s) => s.url)
  return (
    <div className="contact">
      <div
        className="business"
        onPointerMove={tilt}
        onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
      >
        <div>
          <img src="/flame.svg" alt="" />
          <small>STRIKE.</small>
        </div>
        <h2>{data.name}</h2>
        <small>{data.role}</small>
        <div>{c.email ? <a href={'mailto:' + c.email}>{c.email}</a> : data.tagline}</div>
      </div>
      <div className="details">
        <h3>Email</h3>
        {c.email ? (
          <>
            <a href={'mailto:' + c.email}>{c.email} ↗</a>{' '}
            <button onClick={copy} aria-live="polite">
              {status || 'Copy email'}
            </button>
          </>
        ) : (
          <Blank>Email to be added</Blank>
        )}
        <h3>Availability</h3>
        {c.availability || <Blank>To be confirmed</Blank>}
        <h3>Elsewhere</h3>
        {links.length ? (
          links.map((l) => (
            <a key={l.label} href={l.url}>
              {l.label} ↗
            </a>
          ))
        ) : (
          <Blank>Profiles and résumé to come</Blank>
        )}
      </div>
    </div>
  )
}
const pages = { about: About, experience: Experience, projects: Projects, contact: Contact }
const titles = {
  about: 'Behind the spark',
  projects: 'Things I’ve built',
  experience: 'The journey',
  contact: 'Keep the spark alive',
}
export default function Page({ id, pending }: { id: Section; pending: boolean }) {
  const i = sections.findIndex((s) => s.id === id),
    s = sections[i],
    next = sections[(i + 1) % 4],
    Content = pages[id]
  return (
    <main
      className="page"
      tabIndex={-1}
      inert={pending}
      style={{ '--accent': s.color } as CSSProperties}
    >
      <div className="edition">
        <small>
          Match 0{i + 1} &nbsp; / &nbsp; {s.label}
        </small>
        <small>
          {data.name} — {data.role}
        </small>
      </div>
      <h1>
        {titles[id]}
        <span>.</span>
      </h1>
      <Content />
      <div className="end">
        <Link to="/">← Back to box</Link>
        <Link to={'/' + next.id}>{next.label} →</Link>
      </div>
    </main>
  )
}
