import { parseCollection, parseDraft } from '../data/collection.ts'
import { parseContact } from '../data/contact.ts'
import { parseOccupancy } from '../data/occupancy.ts'
import { parseVillaFacts } from '../data/villas.ts'
import { parseTexts } from '../i18n/texts.ts'
import { defaults, type Content, type Section } from './describe.ts'

/** Talks to worker/panel.ts. Every answer is either the data or a reason the panel can explain. */

export type Reason = 'login' | 'conflict' | 'value' | 'down'
export type Answer<T> = { ok: true; data: T } | { ok: false; reason: Reason }

/** A section as saved, with the version it was read at (0: nothing saved yet). */
export type Saved = { [S in Section]: { version: number; value: Content[S] } }

export interface HistoryEntry {
  version: number
  at: string
  by: string
  restoredFrom: number | null
  value: unknown
}

const parsers: { [S in Section]: (v: unknown) => Content[S] | null } = {
  occupancy: parseOccupancy,
  villas: parseVillaFacts,
  contact: parseContact,
  texts: parseTexts,
  collection: parseCollection,
  draft: parseDraft,
}
export const parseSection = <S extends Section>(section: S, v: unknown) => parsers[section](v)

async function call(path: string, method = 'GET', body?: unknown): Promise<Answer<Record<string, unknown>>> {
  const form = body instanceof FormData
  try {
    const res = await fetch(`/admin/api/${path}`, {
      method,
      // An expired login is answered with 401 instead of a login page on another address.
      headers: { 'X-Requested-With': 'XMLHttpRequest', ...(body === undefined || form ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined || form ? body : JSON.stringify(body),
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(form ? 90_000 : 15_000),
    })
    if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) return { ok: false, reason: 'login' }
    if (res.status === 409) return { ok: false, reason: 'conflict' }
    if (res.status === 400 || res.status === 413) return { ok: false, reason: 'value' }
    if (!res.ok) return { ok: false, reason: 'down' }
    return { ok: true, data: (await res.json()) as Record<string, unknown> }
  } catch {
    return { ok: false, reason: 'down' }
  }
}

function readSection<S extends Section>(section: S, given: Record<string, unknown>): Saved[S] | null {
  const item = given[section] as { version: number; value: unknown } | undefined
  if (!item) return { version: 0, value: defaults[section] } as Saved[S]
  const value = parsers[section](item.value)
  return value && ({ version: item.version, value } as Saved[S])
}

export async function loadContent(): Promise<Answer<Saved>> {
  const res = await call('content')
  if (!res.ok) return res
  const given = res.data.content as Record<string, unknown>
  const occupancy = readSection('occupancy', given)
  const villas = readSection('villas', given)
  const contact = readSection('contact', given)
  const texts = readSection('texts', given)
  const collection = readSection('collection', given)
  const draft = readSection('draft', given)
  return occupancy && villas && contact && texts && collection && draft
    ? { ok: true, data: { occupancy, villas, contact, texts, collection, draft } }
    : { ok: false, reason: 'down' }
}

export async function saveSection<S extends Section>(section: S, base: number, value: Content[S]): Promise<Answer<Saved[S]>> {
  const res = await call(`content/${section}`, 'PUT', { base, value })
  return res.ok ? { ok: true, data: res.data as unknown as Saved[S] } : res
}

export async function restoreVersion<S extends Section>(section: S, base: number, version: number): Promise<Answer<Saved[S]>> {
  const res = await call(`restore/${section}`, 'POST', { base, version })
  return res.ok ? { ok: true, data: res.data as unknown as Saved[S] } : res
}

export async function loadHistory(section: Section): Promise<Answer<HistoryEntry[]>> {
  const res = await call(`history/${section}`)
  return res.ok ? { ok: true, data: res.data.history as HistoryEntry[] } : res
}

export async function whoAmI(): Promise<string | null> {
  const res = await call('me')
  return res.ok ? String(res.data.email) : null
}

/** Both sizes of one photo; the answer is its id. */
export async function uploadPhoto(big: Blob, small: Blob): Promise<Answer<string>> {
  const form = new FormData()
  form.set('big', big)
  form.set('small', small)
  const res = await call('photos', 'POST', form)
  return res.ok ? { ok: true, data: String(res.data.id) } : res
}
