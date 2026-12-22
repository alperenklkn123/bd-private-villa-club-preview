import { addDays, isoOf } from '../dates'

/**
 * Villaların dolu günleri bir Google Tablosundan okunur; tabloyu kulüp doldurur.
 * Sütunlar: Villa | Giriş | Çıkış. Adres, tabloda Dosya > Paylaş > Web'de yayınla
 * > CSV ile alınır; böylece yalnızca hücreler yayınlanır, tablonun kendisi gizli
 * kalır. Yayınlanan içerik herkese açıktır, misafir bilgisi yazılmaz.
 * Adres boşken takvim sitede hiç görünmez.
 */
const OCCUPANCY_CSV_URL: string = ''

export const hasOccupancy = OCCUPANCY_CSV_URL !== ''

/** Half-open: the check-out day is free for the next arrival. */
export interface Stay {
  start: string
  end: string
}

/** "20.06.2027", "20/6/2027" or "2027-06-20" → "2027-06-20"; null when it is not a real date. */
export function parseDate(text: string): string | null {
  const s = text.trim()
  const dmy = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s)
  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s)
  if (!dmy && !ymd) return null
  const [y, m, d] = dmy ? [dmy[3], dmy[2], dmy[1]].map(Number) : [ymd![1], ymd![2], ymd![3]].map(Number)
  const iso = isoOf(y, m - 1, d)
  // Date.UTC rolls 31.02 over to March; reject instead of blocking the wrong day.
  return Number(iso.slice(5, 7)) === m && Number(iso.slice(8)) === d ? iso : null
}

/** Stays per villa id. Throws when the text is not our sheet. */
export function parseOccupancy(csv: string): Record<string, Stay[]> {
  const rows = csv.split(/\r?\n/).map((line) => line.split(/[,;]/).map((c) => c.trim().replace(/^"|"$/g, '')))
  const head = rows.findIndex((r) => r[0] === 'Villa')
  if (head < 0) throw new Error('Occupancy sheet: header row not found')
  const out: Record<string, Stay[]> = {}
  for (const [villa = '', from = '', to = ''] of rows.slice(head + 1)) {
    const id = /\d+/.exec(villa)?.[0]
    const start = parseDate(from)
    if (!id || !start) continue
    const end = parseDate(to)
    // A missing or reversed check-out still blocks the arrival night, never nothing.
    ;(out[id] ??= []).push({ start, end: end && end > start ? end : addDays(start, 1) })
  }
  return out
}

const FRESH_MS = 60_000
let cached: { at: number; data: Promise<Record<string, Stay[]>> } | null = null

/** One request shared by all villa pages, repeated at most once a minute. */
export function loadOccupancy() {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.data
  const data = fetch(OCCUPANCY_CSV_URL, { credentials: 'omit' }).then(async (r) => {
    if (!r.ok) throw new Error(`Occupancy sheet: ${r.status}`)
    return parseOccupancy(await r.text())
  })
  const entry = { at: Date.now(), data }
  cached = entry
  data.catch(() => {
    if (cached === entry) cached = null
  })
  return data
}
