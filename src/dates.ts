/** Date helpers on plain "YYYY-MM-DD" strings, computed in UTC to avoid TZ drift. */
export function toUTC(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function fromUTC(ms: number) {
  return new Date(ms).toISOString().slice(0, 10)
}

export function addDays(iso: string, days: number) {
  return fromUTC(toUTC(iso) + days * 86_400_000)
}

export function isoOf(year: number, monthIndex: number, day: number) {
  return fromUTC(Date.UTC(year, monthIndex, day))
}

/** Half-open ranges [start, end). */
export function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart < bEnd && bStart < aEnd
}

export function formatDate(iso: string, lang: string, opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
    ...opts,
  }).format(new Date(toUTC(iso)))
}

export function formatRange(start: string, end: string, lang: string) {
  const short: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  return `${formatDate(start, lang, short)} – ${formatDate(end, lang)}`
}

export function monthLabel(year: number, monthIndex: number, lang: string) {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthIndex, 1)))
}

export function weekdayLabels(lang: string) {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2024, 0, 1 + i))),
  )
}

export function todayISO() {
  const n = new Date()
  return isoOf(n.getFullYear(), n.getMonth(), n.getDate())
}
