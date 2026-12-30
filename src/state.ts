import { create } from 'zustand'
import { sections, sectionFor, type Section } from './data/portfolio'
export type Phase =
  | 'closed'
  | 'opening'
  | 'closing'
  | 'dragging'
  | 'open'
  | 'selected'
  | 'extracting'
  | 'striking'
  | 'igniting'
  | 'transitioning'
  | 'active'
  | 'returning'
export function read(key: string) {
  try {
    return localStorage.getItem('strike.' + key)
  } catch {
    return null
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem('strike.' + key, value)
  } catch {
    /* Session-only in private browsing */
  }
}
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const initial = sectionFor(location.pathname)?.id
type State = {
  phase: Phase
  selected?: Section
  hover?: Section
  visited: Section[]
  skip: boolean
  sound: boolean
  reduce: boolean
  ready: boolean
  fallback: boolean
  visit: (id?: Section) => void
}
export const useBox = create<State>((set, get) => ({
  phase: initial ? 'active' : 'closed',
  selected: initial,
  visited: sections.filter((s) => read('visited')?.split(',').includes(s.id)).map((s) => s.id),
  skip: read('skip') === 'true',
  sound: read('sound') !== 'false',
  reduce: reduced.matches,
  ready: false,
  fallback: false,
  visit(id) {
    const visited = id ? [...new Set([...get().visited, id])] : []
    save('visited', visited.join(','))
    set({ visited })
  },
}))
export const update = useBox.setState
export const current = useBox.getState
reduced.addEventListener('change', (e) => update({ reduce: e.matches }))
export const burn = { start: 1.54, end: 2.56 }

// Transient values shared by the animation timeline and the on-demand renderer.
export const motion = {
  open: initial ? 1 : 0,
  time: 0,
  back: 0,
  draw: () => {},
  bounds: [] as { id: Section; x: number; y: number; u: number; v: number }[],
  box: [] as number[][],
  slide: 300,
}
