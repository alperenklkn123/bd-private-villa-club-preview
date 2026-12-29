/**
 * Villa verileri — müşterinin 19 Aralık 2026'da dokümana yazdığı bilgiler.
 * layout: oda planı (1+1, 3+1 …); bedrooms bundan gelir.
 * capacity: kişi aralığı, ör. '2–4'.
 * Yönetim panelinden değiştirilen bilgiler bunların yerine geçer.
 */
export interface Villa {
  id: string
  destinationId: string
  layout: string
  bedrooms: number | null
  bathrooms: number | null
  capacity: string | null
  privatePool: boolean | null
  heatedPool: boolean | null
  jacuzzi: boolean | null
  bbq: boolean | null
  seaView: boolean | null
  /** Its own spot on the map; otherwise the destination's. */
  at?: Point
  /** Photos chosen in the panel, in order (see data/collection.ts). */
  photos?: string[]
}

export interface Point {
  lat: number
  lng: number
}

/** What the club can change about a villa in its panel. */
export interface VillaFacts {
  bedrooms: number
  bathrooms: number
  guestsMin: number
  guestsMax: number
  privatePool: boolean
  heatedPool: boolean
  jacuzzi: boolean
  bbq: boolean
  seaView: boolean
}
export type AllVillaFacts = Record<string, VillaFacts>

const allAmenities = { privatePool: true, heatedPool: true, jacuzzi: true, bbq: true, seaView: true }

export const villaFacts: AllVillaFacts = {
  '101': { bedrooms: 1, bathrooms: 1, guestsMin: 2, guestsMax: 4, ...allAmenities },
  '102': { bedrooms: 3, bathrooms: 3, guestsMin: 6, guestsMax: 8, ...allAmenities },
  '103': { bedrooms: 2, bathrooms: 3, guestsMin: 4, guestsMax: 6, ...allAmenities },
  '104': { bedrooms: 3, bathrooms: 3, guestsMin: 8, guestsMax: 10, ...allAmenities },
  '105': { bedrooms: 3, bathrooms: 3, guestsMin: 6, guestsMax: 8, ...allAmenities },
}

/** Limits of the number fields, also used by the panel's buttons. */
export const FACT_LIMITS = { bedrooms: [1, 12], bathrooms: [1, 12], guestsMin: [1, 30], guestsMax: [1, 30] } as const
const NUMBERS = Object.keys(FACT_LIMITS) as (keyof typeof FACT_LIMITS)[]
const SWITCHES = ['privatePool', 'heatedPool', 'jacuzzi', 'bbq', 'seaView'] as const

export function parseFacts(facts: unknown): VillaFacts | null {
  if (typeof facts !== 'object' || facts === null) return null
  const f = facts as VillaFacts
  const numbersOk = NUMBERS.every((k) => Number.isInteger(f[k]) && f[k] >= FACT_LIMITS[k][0] && f[k] <= FACT_LIMITS[k][1])
  if (!numbersOk || f.guestsMin > f.guestsMax || !SWITCHES.every((k) => typeof f[k] === 'boolean')) return null
  return Object.keys(facts).length === NUMBERS.length + SWITCHES.length ? { ...f } : null
}

/** Checks villa details from the panel or the server; one wrong value refuses everything. */
export function parseVillaFacts(v: unknown): AllVillaFacts | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const given = v as Record<string, unknown>
  if (Object.keys(given).some((id) => !Object.hasOwn(villaFacts, id))) return null
  const result: AllVillaFacts = {}
  for (const id of Object.keys(villaFacts)) {
    const facts = parseFacts(Object.hasOwn(given, id) ? given[id] : villaFacts[id])
    if (!facts) return null
    result[id] = facts
  }
  return result
}

/** The villas as the pages show them. */
export function toVillas(all: AllVillaFacts): Villa[] {
  return Object.entries(all).map(([id, { guestsMin, guestsMax, ...f }]) => ({
    id,
    destinationId: 'kalkan',
    layout: `${f.bedrooms}+1`,
    capacity: guestsMin === guestsMax ? `${guestsMin}` : `${guestsMin}–${guestsMax}`,
    ...f,
  }))
}

/** For what doesn't change in the panel (addresses, page list). Details: useContent() in lib/liveContent.ts. */
export const villas: Villa[] = toVillas(villaFacts)

/**
 * Destinasyonlar. Yalnızca `active: true` olanlar villa ve rezervasyon
 * akışlarında görünür. Diğerleri yalnızca "gelecek vizyonu" olarak sunulur.
 */
export interface Destination {
  id: string
  active: boolean
  /** Bu destinasyondaki villaların harita konumu; yoksa villa sayfasında harita çıkmaz. */
  location?: Point
}

export const destinations: Destination[] = [
  { id: 'kalkan', active: true, location: { lat: 36.247879, lng: 29.3352833 } },
  { id: 'greece', active: false },
  { id: 'spain', active: false },
  { id: 'thailand', active: false },
  { id: 'bali', active: false },
  { id: 'zanzibar', active: false },
  { id: 'dubai', active: false },
]
