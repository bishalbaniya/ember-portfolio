import gsap from 'gsap'
import { current, update, motion } from './state'
import { type Section } from './data/portfolio'
import { sound } from './audio'

export function freshBox() {
  current().visit()
  if (current().phase === 'open') slide(false)
  else {
    cancel()
    motion.open = 0
    update({ phase: 'closed', selected: undefined, hover: undefined })
    motion.draw()
    sound('tap')
  }
}
let animation: gsap.core.Animation | undefined
export function cancel() {
  animation?.kill()
  motion.time = motion.back = 0
}
export function slide(open: boolean, focus = false) {
  if (!['open', 'closed', 'dragging'].includes(current().phase)) return
  cancel()
  update({ phase: open ? 'opening' : 'closing', hover: undefined, selected: undefined })
  sound(open ? 'slide' : 'close')
  animation = gsap.to(motion, {
    open: Number(open),
    duration: current().reduce ? 0.07 : 0.57,
    ease: open ? 'back.out(1.1)' : 'power3.out',
    onUpdate: () => motion.draw(),
    onComplete: () => {
      update({ phase: open ? 'open' : 'closed' })
      if (focus)
        requestAnimationFrame(() => document.querySelector<HTMLElement>('.hint button')?.focus())
    },
  })
}
export function choose(id: Section, go: () => void) {
  const { phase, skip, reduce, fallback } = current()
  if (phase !== 'open') return
  cancel()
  update({ phase: 'selected', selected: id, hover: undefined })
  sound('lift')
  if (skip || reduce || fallback) {
    go()
    return
  }
  const timeline = gsap.timeline({ onUpdate: () => motion.draw(), onComplete: go })
  animation = timeline
  timeline
    .to(motion, { time: 0.88, duration: 0.88, ease: 'none' })
    .to(motion, { time: 1.39, duration: 0.9, ease: 'none' })
    .to(motion, { time: 2.06, duration: 1.15, ease: 'none' })
    .call(() => update({ phase: 'extracting' }), [], 0.01)
    .call(
      () => {
        update({ phase: 'striking' })
        sound('strike')
      },
      [],
      0.7,
    )
    .call(
      () => {
        update({ phase: 'igniting' })
        sound('fire')
      },
      [],
      0.88,
    )
    .call(() => update({ phase: 'transitioning' }), [], 1.78)
}
export function backToTray() {
  cancel()
  motion.open = 1
  motion.back = 0.001
  update({ phase: 'returning', hover: undefined })
  motion.draw()
  const { skip, reduce, fallback } = current()
  const duration = skip || reduce || fallback ? 0.01 : 0.73
  const timeline = gsap.timeline()
  animation = timeline
  const home = document.querySelector('.home')
  if (home && duration > 0.1)
    timeline.fromTo(home, { opacity: 0 }, { opacity: 1, duration: 0.28, clearProps: 'opacity' }, 0)
  timeline.to(
    motion,
    {
      back: 1,
      ease: 'none',
      duration,
      onUpdate: () => motion.draw(),
      onComplete: () => {
        motion.back = 0
        update({ phase: 'open', selected: undefined })
        motion.draw()
      },
    },
    0,
  )
}
export function target(x: number, y: number) {
  let dist = Infinity,
    id: Section | undefined
  for (const s of motion.bounds) {
    const dx = s.u - s.x,
      dy = s.v - s.y
    const f = Math.max(0, Math.min(1, ((x - s.x) * dx + (y - s.y) * dy) / (dx * dx + dy * dy)))
    const d = Math.hypot(s.x + dx * f - x, s.y + dy * f - y)
    if (d < dist && d < Math.max(22, motion.slide * 0.068)) {
      dist = d
      id = s.id
    }
  }
  return id
}
export function overBox(x: number, y: number) {
  const corners = [0, 1, 2, 7, 5, 6].map((i) => motion.box[i])
  return (
    motion.box.length &&
    corners.every(([a, b], i) => {
      const [c, d] = corners[(i + 1) % corners.length]
      return (c - a) * (y - b) - (d - b) * (x - a) >= -1
    })
  )
}
