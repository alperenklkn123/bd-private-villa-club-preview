import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

/**
 * Minimal hash router. Hash routing keeps the demo working from any static
 * preview server without rewrite rules.
 */
function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

function getFull() {
  const raw = window.location.hash.replace(/^#/, '')
  return raw.startsWith('/') ? raw : '/'
}

function getPath() {
  return getFull().split('?')[0]
}

function getSearch() {
  return getFull().split('?')[1] ?? ''
}

/** Current route path without the query part, e.g. "/villalar/101". */
export function usePath() {
  return useSyncExternalStore(subscribe, getPath, () => '/')
}

/** Query parameters inside the hash, e.g. "#/bilgi-talebi?paket=gold". */
export function useQuery() {
  const search = useSyncExternalStore(subscribe, getSearch, () => '')
  return new URLSearchParams(search)
}

export function navigate(to: string) {
  if (getFull() === to) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  window.location.hash = to
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(to)
  }
  return <a href={`#${to}`} onClick={handle} {...rest} />
}

/** Matches "/villalar/:id" style patterns. */
export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean)
  const s = path.split('/').filter(Boolean)
  if (p.length !== s.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(s[i])
    else if (p[i] !== s[i]) return null
  }
  return params
}
