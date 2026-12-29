import { useEffect, useSyncExternalStore } from 'react'
import { emptyCollection, isAltered, parseCollection, shownPlaces, shownVillas } from '../data/collection'
import { contactDefaults, parseContact, type Contact } from '../data/contact'
import { occupancy, parseOccupancy, type Occupancy, type Stay } from '../data/occupancy'
import { parseVillaFacts, villaFacts, type Destination } from '../data/villas'
import { parseTexts, type Site } from '../i18n/texts'
import { readStore, writeStore } from '../storage'

/**
 * Content the club changes in its panel, fetched while the page is already open.
 * Off until the panel goes live (only the trial build sets VITE_PANEL): the site
 * then shows what is in src/data.
 */
const live = import.meta.env.VITE_PANEL === '1'
/** Opened inside the panel's editor (src/panel/SiteFrame.tsx), which then says what to show. */
export const editing = live && window.name === 'bd-duzenle' && window.parent !== window
/** The same, only to look at: a new villa before it is published. */
export const previewing = live && window.name === 'bd-onizle' && window.parent !== window
const LAST = 'bdvc-content'

interface Content extends Site {
  /** The places on the site, the ones with villas first. */
  destinations: Destination[]
  contact: Contact
  /** Only while the panel edits the site: tags each text with its address (src/edit/frame.ts). */
  mark?: (path: string, text: string) => string
}
interface State extends Content {
  stays: Occupancy | 'loading' | 'unavailable'
}

/** Anything missing or damaged falls back to what is in the code. */
function readContent(v: unknown): Content {
  const given = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>
  const facts = given.villas === undefined ? null : parseVillaFacts(given.villas)
  const collection = (given.collection === undefined ? null : parseCollection(given.collection)) ?? emptyCollection
  const villas = shownVillas(facts ?? villaFacts, collection)
  return {
    collection,
    altered: isAltered(collection),
    villas,
    destinations: shownPlaces(collection, villas),
    contact: (given.contact === undefined ? null : parseContact(given.contact)) ?? contactDefaults,
    texts: (given.texts === undefined ? null : parseTexts(given.texts)) ?? {},
  }
}

// Start with what this visitor saw last, so a changed phone number doesn't flip on screen.
let state: State = live
  ? { ...readContent(readStore<unknown>(LAST, null)), stays: 'loading' }
  : { ...readContent(null), stays: occupancy }
let started = false
const listeners = new Set<() => void>()

async function load(): Promise<State> {
  // Old booked dates would mislead, so those are never kept.
  const failed: State = { ...state, stays: 'unavailable' }
  try {
    const res = await fetch('/api/content', { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return failed
    const { content } = (await res.json()) as { content?: Record<string, unknown> }
    if (!content) return failed
    writeStore(LAST, { villas: content.villas, contact: content.contact, texts: content.texts, collection: content.collection })
    // Nothing saved yet: what the code says still holds.
    const stays = content.occupancy === undefined ? occupancy : parseOccupancy(content.occupancy)
    return { ...readContent(content), stays: stays ?? 'unavailable' }
  } catch {
    return failed
  }
}

export function loadContent() {
  if (!live || editing || previewing || started) return
  started = true
  void load().then((next) => {
    state = next
    // Try again on the next page that needs it.
    if (next.stays === 'unavailable') started = false
    listeners.forEach((l) => l())
  })
}

/** The panel's editor shows what is being typed, before it is saved. */
export function showDraft(content: Record<string, unknown>, mark: Content['mark']) {
  state = { ...readContent(content), stays: parseOccupancy(content.occupancy) ?? 'unavailable', mark }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function useContent(): Content {
  return useSyncExternalStore(subscribe, () => state)
}

/** The club's changes are still on their way: a villa it added isn't known yet. */
export function useContentLoading(): boolean {
  return useSyncExternalStore(subscribe, () => state.stays === 'loading')
}

/** A villa's booked dates. Never guesses: without fresh data it says so. */
export function useStays(villaId: string): Stay[] | 'loading' | 'unavailable' {
  const { stays } = useSyncExternalStore(subscribe, () => state)
  useEffect(loadContent, [])
  return typeof stays === 'string' ? stays : (stays[villaId] ?? [])
}
