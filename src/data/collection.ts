import { parseStays, type Stay } from './occupancy.ts'
import { destinations, parseFacts, toVillas, villaFacts, type AllVillaFacts, type Destination, type Point, type Villa, type VillaFacts } from './villas.ts'

/** What the club adds to or takes off its collection in the panel: villas, places, photos. */

export interface AddedVilla {
  place: string
  facts: VillaFacts
  /** Turkish; the other languages get a sentence made of the facts (src/i18n/aboutVilla.ts). */
  about: string
  /** Null: no map on its page. */
  at: Point | null
}

export interface Collection {
  /** Places that are not in `destinations`: "yer-1" -> "Bodrum, Türkiye". */
  places: Record<string, string>
  villas: Record<string, AddedVilla>
  /** In order, the first one is the cover. An uploaded photo's id, or "06" for a file in public/media/villas. */
  photos: Record<string, string[]>
  /** Kept with everything they have, but not on the site. */
  hidden: string[]
  /** The first villas' own spots on the map; without one they share Kalkan's. */
  spots: Record<string, Point>
  /** Whether a place without villas is listed as planned: on for the ones in `destinations`, off for added ones. */
  soon: Record<string, boolean>
}

export const emptyCollection: Collection = { places: {}, villas: {}, photos: {}, hidden: [], spots: {}, soon: {} }

export const MIN_PHOTOS = 3
export const MAX_PHOTOS = 60
export const MAX_ABOUT = 1500
export const MAX_PLACE = 60

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
export const isVillaId = (id: string) => /^[1-9]\d{2,3}$/.test(id)
export const isUpload = (ref: string) => /^[0-9a-f]{32}$/.test(ref)
const isOwn = (id: string) => Object.hasOwn(villaFacts, id)

/** One line without stray spaces or invisible characters. */
export const oneLine = (typed: string) => typed.replace(/[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}]+/gu, ' ').trim()

export function parsePoint(v: unknown): Point | null {
  if (!isObject(v) || typeof v.lat !== 'number' || typeof v.lng !== 'number') return null
  if (!(Math.abs(v.lat) <= 85) || !(Math.abs(v.lng) <= 180)) return null
  const six = (n: number) => Math.round(n * 1e6) / 1e6
  return { lat: six(v.lat), lng: six(v.lng) }
}

/** Each photo once; an unknown kind of name refuses the list. Files on disk belong to the first villas only. */
function parsePhotos(id: string, v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length > MAX_PHOTOS) return null
  if (!v.every((ref) => typeof ref === 'string' && (isUpload(ref) || (isOwn(id) && /^\d\d$/.test(ref))))) return null
  return [...new Set(v as string[])]
}

/** Checks the whole collection; a villa that isn't complete refuses everything, so none can appear half-finished. */
export function parseCollection(v: unknown): Collection | null {
  if (!isObject(v)) return null
  const { places = {}, villas = {}, photos = {}, hidden = [], spots = {}, soon = {} } = v
  if (!isObject(places) || !isObject(villas) || !isObject(photos) || !Array.isArray(hidden) || !isObject(spots) || !isObject(soon)) return null
  const result: Collection = { places: {}, villas: {}, photos: {}, hidden: [], spots: {}, soon: {} }

  for (const [id, name] of Object.entries(places)) {
    const clean = typeof name === 'string' ? oneLine(name) : ''
    if (!/^yer-\d{1,3}$/.test(id) || !clean || clean.length > MAX_PLACE) return null
    result.places[id] = clean
  }
  const isPlace = (id: unknown): id is string =>
    typeof id === 'string' && (destinations.some((d) => d.id === id) || Object.hasOwn(result.places, id))

  for (const [id, given] of Object.entries(villas)) {
    if (!isVillaId(id) || isOwn(id) || !isObject(given) || !isPlace(given.place)) return null
    const facts = parseFacts(given.facts)
    const about = typeof given.about === 'string' ? oneLine(given.about) : ''
    const at = given.at === null ? null : parsePoint(given.at)
    if (!facts || !about || about.length > MAX_ABOUT || (given.at !== null && !at)) return null
    result.villas[id] = { place: given.place, facts, about, at }
  }

  const isVilla = (id: unknown): id is string => typeof id === 'string' && (isOwn(id) || Object.hasOwn(result.villas, id))
  for (const [id, given] of Object.entries(photos)) {
    const list = isVilla(id) ? parsePhotos(id, given) : null
    if (!list || list.length < MIN_PHOTOS) return null
    result.photos[id] = list
  }
  if (Object.keys(result.villas).some((id) => !result.photos[id])) return null

  if (!hidden.every(isVilla)) return null
  result.hidden = [...new Set(hidden as string[])].sort()

  for (const [id, given] of Object.entries(spots)) {
    const at = isOwn(id) ? parsePoint(given) : null
    if (!at) return null
    result.spots[id] = at
  }
  for (const [id, on] of Object.entries(soon)) {
    if (!isPlace(id) || typeof on !== 'boolean') return null
    result.soon[id] = on
  }
  return result
}

/** Every villa there is, by number, hidden ones included. */
export function allVillas(facts: AllVillaFacts, c: Collection): Villa[] {
  const added = toVillas(Object.fromEntries(Object.entries(c.villas).map(([id, v]) => [id, v.facts])))
    .map((v) => ({ ...v, destinationId: c.villas[v.id].place, at: c.villas[v.id].at ?? undefined }))
  return [...toVillas(facts), ...added]
    .map((v) => ({ ...v, ...(c.photos[v.id] ? { photos: c.photos[v.id] } : {}), ...(c.spots[v.id] ? { at: c.spots[v.id] } : {}) }))
    .sort((a, b) => Number(a.id) - Number(b.id))
}

/** The villas on the site. */
export const shownVillas = (facts: AllVillaFacts, c: Collection) => allVillas(facts, c).filter((v) => !c.hidden.includes(v.id))

/** Listed without a villa, as planned. */
export const isSoon = (c: Collection, place: string) => c.soon[place] ?? !Object.hasOwn(c.places, place)

/** Places with villas come first, then the planned ones. */
export function shownPlaces(c: Collection, shown: Villa[]): Destination[] {
  const has = (id: string) => shown.some((v) => v.destinationId === id)
  const all = [
    ...destinations.map((d) => ({ ...d, active: has(d.id) })),
    ...Object.keys(c.places).map((id) => ({ id, active: has(id) })),
  ].filter((d) => d.active || isSoon(c, d.id))
  return [...all.filter((d) => d.active), ...all.filter((d) => !d.active)]
}

/** The site no longer has exactly the five villas its texts count. */
export const isAltered = (c: Collection) => Object.keys(c.villas).some((id) => !c.hidden.includes(id)) || c.hidden.some(isOwn)

/* ---------- The villa being added, saved after every answer ---------- */

export interface Draft {
  id: string
  /** One of the known places, or '' with `newPlace` filled in. */
  place: string
  newPlace: string
  photos: string[]
  facts: VillaFacts
  about: string
  at: Point | null
  /** The club chose not to show a map. */
  noMap: boolean
  stays: Stay[]
  /** Questions answered so far. */
  done: string[]
}
/** Null: nothing is being added. */
export interface DraftBox {
  villa: Draft | null
}

const noFacts: VillaFacts = { bedrooms: 1, bathrooms: 1, guestsMin: 2, guestsMax: 2, privatePool: false, heatedPool: false, jacuzzi: false, bbq: false, seaView: false }

export function newDraft(c: Collection): Draft {
  const taken = [...Object.keys(villaFacts), ...Object.keys(c.villas)].map(Number)
  let id = Math.max(...taken) + 1
  if (id > 9999) for (id = 100; taken.includes(id);) id++
  return { id: String(id), place: '', newPlace: '', photos: [], facts: noFacts, about: '', at: null, noMap: false, stays: [], done: [] }
}

/** Unfinished answers are fine here; only their kind and size are checked. */
export function parseDraft(v: unknown): DraftBox | null {
  if (!isObject(v)) return null
  if (v.villa === null) return { villa: null }
  const d = v.villa
  if (!isObject(d)) return null
  const text = (t: unknown, max: number) => (typeof t === 'string' && t.length <= max ? t : null)
  const [id, place, newPlace, about] = [text(d.id, 6), text(d.place, 20), text(d.newPlace, MAX_PLACE), text(d.about, MAX_ABOUT)]
  const photos = parsePhotos('', d.photos)
  const [facts, stays] = [parseFacts(d.facts), parseStays(d.stays)]
  const at = d.at === null ? null : parsePoint(d.at)
  if (id === null || place === null || newPlace === null || about === null || !photos || !facts || !stays || (d.at !== null && !at)) return null
  if (typeof d.noMap !== 'boolean' || !Array.isArray(d.done) || d.done.length > 20 || !d.done.every((s) => text(s, 20) !== null)) return null
  return { villa: { id, place, newPlace, photos, facts, about, at, noMap: d.noMap, stays, done: d.done as string[] } }
}

const fold = (s: string) => oneLine(s).toLocaleLowerCase('tr')

/** The place with this name, if the club has one already. */
export function placeNamed(name: string, names: Record<string, string>): string | undefined {
  return Object.keys(names).find((id) => fold(names[id]) === fold(name) || fold(names[id].split(',')[0]) === fold(name))
}

/** The id for a place still to be added. */
export function freePlace(c: Collection): string {
  let n = 1
  while (c.places[`yer-${n}`]) n++
  return `yer-${n}`
}

/** The collection with the finished villa in it. */
export function withDraft(c: Collection, d: Draft): Collection {
  const place = d.place || freePlace(c)
  const places = d.place ? c.places : { ...c.places, [place]: oneLine(d.newPlace) }
  return {
    ...c,
    places,
    villas: { ...c.villas, [d.id]: { place, facts: d.facts, about: oneLine(d.about), at: d.noMap ? null : d.at } },
    photos: { ...c.photos, [d.id]: d.photos },
  }
}

export const isTaken = (id: string, c: Collection) => isOwn(id) || Object.hasOwn(c.villas, id)
