import { villas } from './villas.ts'

/** Yarı açık aralık: çıkış günü boş görünür, aynı gün yeni misafir girebilir. */
export interface Stay {
  start: string
  end: string
}

/** Her villanın dolu tarihleri, "YYYY-AA-GG" biçiminde. */
export type Occupancy = Record<string, Stay[]>

/**
 * Yönetim paneli açılana kadar sitede görünen tarihler. Repo herkese açık:
 * misafir adı ya da not yazılmaz.
 * Örnek: '101': [{ start: '2027-06-19', end: '2027-06-26' }]
 */
export const occupancy: Occupancy = {
  '101': [],
  '102': [],
  '103': [],
  '104': [],
  '105': [],
}

/** How many months the calendars show, counting the current one. */
export const MONTHS_AHEAD = 18

/** Longer than any stay: a mistyped year. */
const MAX_NIGHTS = 366

function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(v)) return false
  const ms = Date.parse(`${v}T00:00:00Z`)
  // "2027-02-30" would roll over to March.
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === v
}

function parseStay(v: unknown): Stay | null {
  if (typeof v !== 'object' || v === null) return null
  const { start, end, ...rest } = v as Record<string, unknown>
  // Extra fields are refused so that nobody's name can end up on the public site.
  if (Object.keys(rest).length || !isDate(start) || !isDate(end)) return null
  const nights = (Date.parse(end) - Date.parse(start)) / 86_400_000
  return nights >= 1 && nights <= MAX_NIGHTS ? { start, end } : null
}

/** One villa's stays in order; null when any of them is doubtful or two overlap. */
export function parseStays(list: unknown): Stay[] | null {
  if (!Array.isArray(list)) return null
  const stays: Stay[] = []
  for (const item of list) {
    const stay = parseStay(item)
    if (!stay) return null
    stays.push(stay)
  }
  stays.sort((a, b) => (a.start < b.start ? -1 : 1))
  return stays.some((s, i) => i > 0 && s.start < stays[i - 1].end) ? null : stays
}

/**
 * Checks occupancy coming from the panel or the server. One doubtful stay
 * refuses everything: a calendar that is partly right is worse than none.
 * Villas added in the panel (data/collection.ts) are only known by their number here.
 */
export function parseOccupancy(v: unknown): Occupancy | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const given = v as Record<string, unknown>
  if (!Object.keys(given).every((id) => /^[1-9]\d{2,3}$/.test(id))) return null

  const result: Occupancy = {}
  for (const id of new Set([...villas.map((v) => v.id), ...Object.keys(given)])) {
    const stays = parseStays(Object.hasOwn(given, id) ? given[id] : [])
    if (!stays) return null
    result[id] = stays
  }
  return result
}
