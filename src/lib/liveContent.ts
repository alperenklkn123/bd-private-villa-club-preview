import { useEffect, useSyncExternalStore } from 'react'
import { occupancy, parseOccupancy, type Occupancy, type Stay } from '../data/occupancy'

/**
 * Content the club changes in its panel, fetched while the page is already open.
 * Off until the panel goes live (only the trial build sets VITE_PANEL): the site
 * then shows what is in src/data.
 */
const live = import.meta.env.VITE_PANEL === '1'

type State = { status: 'loading' | 'unavailable' } | { status: 'ready'; occupancy: Occupancy }

let state: State = live ? { status: 'loading' } : { status: 'ready', occupancy }
let started = false
const listeners = new Set<() => void>()

async function load(): Promise<State> {
  try {
    const res = await fetch('/api/content', { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return { status: 'unavailable' }
    const { content } = (await res.json()) as { content?: { occupancy?: unknown } }
    if (!content) return { status: 'unavailable' }
    // Nothing saved yet: what the code says still holds.
    const checked = content.occupancy === undefined ? occupancy : parseOccupancy(content.occupancy)
    return checked ? { status: 'ready', occupancy: checked } : { status: 'unavailable' }
  } catch {
    return { status: 'unavailable' }
  }
}

function start() {
  if (!live || started) return
  started = true
  void load().then((next) => {
    state = next
    // Try again on the next page that needs it.
    if (next.status === 'unavailable') started = false
    listeners.forEach((l) => l())
  })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** A villa's booked dates. Never guesses: without fresh data it says so. */
export function useStays(villaId: string): Stay[] | 'loading' | 'unavailable' {
  const now = useSyncExternalStore(subscribe, () => state)
  useEffect(start, [])
  return now.status === 'ready' ? (now.occupancy[villaId] ?? []) : now.status
}
