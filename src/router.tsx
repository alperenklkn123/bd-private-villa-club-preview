import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

/**
 * Minimal router on real addresses ("/villalar/101"). The build writes one HTML
 * file per page (see vite.config.ts), so each address also opens directly.
 */

/** Where the site is mounted, without the trailing slash: '' on the real domain. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((cb) => cb())

/** Address of a site page for a plain link, e.g. "/kvkk". */
export const hrefTo = (to: string) => `${BASE}${to}`

/** Pages used to live behind "#/": links already sent to people keep working. */
function adoptOldAddress() {
  const old = window.location.hash
  if (old.startsWith('#/')) window.history.replaceState(null, '', hrefTo(old.slice(1)))
}
adoptOldAddress()

window.addEventListener('popstate', notify)
window.addEventListener('hashchange', () => {
  adoptOldAddress()
  notify()
})

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getPath() {
  const { pathname } = window.location
  const path = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname
  return path.replace(/\/+$/, '') || '/'
}

const getSearch = () => window.location.search

/** Current route path without the query part, e.g. "/villalar/101". */
export function usePath() {
  return useSyncExternalStore(subscribe, getPath, () => '/')
}

/** Query parameters, e.g. "/bilgi-talebi?paket=gold". */
export function useQuery() {
  const search = useSyncExternalStore(subscribe, getSearch, () => '')
  return new URLSearchParams(search)
}

export function navigate(to: string) {
  if (getPath() + getSearch() === to) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  window.history.pushState(null, '', hrefTo(to))
  notify()
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(to)
  }
  return <a href={hrefTo(to)} onClick={handle} {...rest} />
}

/** Matches "/villalar/:id" style patterns. */
export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean)
  const s = path.split('/').filter(Boolean)
  if (p.length !== s.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) {
      try {
        params[p[i].slice(1)] = decodeURIComponent(s[i])
      } catch {
        return null // a mangled address: not one of ours
      }
    } else if (p[i] !== s[i]) return null
  }
  return params
}
