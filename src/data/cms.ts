import { portfolio, chapters, type Portfolio } from './portfolio'

function isPortfolio(data: Portfolio): boolean {
  const strings = (items: string[]) => Array.isArray(items) && items.every((i) => typeof i === 'string')
  const link = (url?: string) => !url || /^https?:\/\//i.test(url)
  const { about, contact, projects, timeline } = data
  return (
    [data.name, data.role, data.tagline].every((s) => typeof s === 'string' && s.length > 0) &&
    strings(about.skills) &&
    link(about.portrait) &&
    [contact.github, contact.linkedin, contact.resume].every(link) &&
    Array.isArray(contact.socials) &&
    contact.socials.every((s) => link(s.url) && typeof s.label === 'string') &&
    Array.isArray(projects) &&
    projects.every(
      (p) =>
        strings(p.stack) &&
        [p.live, p.cover, p.github].every(link) &&
        chapters.every((key) => typeof p.study[key] === 'string'),
    ) &&
    Array.isArray(timeline) &&
    timeline.every((e) => strings(e.responsibilities) && strings(e.achievements))
  )
}

// Resolve once before rendering, so the package artwork and pages use the same edition.
export async function loadPortfolio() {
  const endpoint = import.meta.env.VITE_PORTFOLIO_API
  if (!endpoint) return
  const key = 'strike.bishal.portfolio.' + endpoint
  const abort = new AbortController()
  const timeout = setTimeout(() => abort.abort(), 2500)
  try {
    const res = await fetch(endpoint, { signal: abort.signal, credentials: 'omit', cache: 'no-store' })
    if (!res.ok) throw new Error('CMS unavailable')
    const data: Portfolio = await res.json()
    if (!isPortfolio(data)) throw new Error('Invalid portfolio')
    // A fresh WordPress install has an identity but no published content.
    if (!data.about.introduction && !data.contact.email && !data.projects.length && !data.timeline.length) return
    Object.assign(portfolio, data)
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      /* Private browser */
    }
  } catch {
    try {
      const cached = JSON.parse(localStorage.getItem(key) || 'null')
      if (cached && isPortfolio(cached)) Object.assign(portfolio, cached)
    } catch {
      /* Local portfolio remains available offline. */
    }
  } finally {
    clearTimeout(timeout)
  }
}
