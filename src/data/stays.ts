import type { Stay } from './occupancy.ts'

/** Edits to a villa's booked dates. All ranges are half-open, like Stay. */

const DAY = 86_400_000
const byStart = (a: Stay, b: Stay) => (a.start < b.start ? -1 : 1)

export const nights = ({ start, end }: Stay) => Math.round((Date.parse(end) - Date.parse(start)) / DAY)

/** Books a range. Stays it overlaps become one with it; a stay that only touches it is left as it is. */
export function addStay(stays: Stay[], range: Stay): Stay[] {
  let { start, end } = range
  const rest: Stay[] = []
  for (const s of [...stays].sort(byStart)) {
    if (s.start < end && start < s.end) {
      if (s.start < start) start = s.start
      if (s.end > end) end = s.end
    } else rest.push(s)
  }
  return [...rest, { start, end }].sort(byStart)
}

/** Frees a range, keeping what is booked before and after it. */
export function clearRange(stays: Stay[], range: Stay): Stay[] {
  return stays
    .flatMap((s) => {
      if (s.end <= range.start || s.start >= range.end) return [s]
      const left: Stay[] = []
      if (s.start < range.start) left.push({ start: s.start, end: range.start })
      if (s.end > range.end) left.push({ start: range.end, end: s.end })
      return left
    })
    .sort(byStart)
}

/** How many nights inside the range are booked. */
export function bookedNights(stays: Stay[], range: Stay): number {
  return stays.reduce((sum, s) => {
    const start = s.start > range.start ? s.start : range.start
    const end = s.end < range.end ? s.end : range.end
    return start < end ? sum + nights({ start, end }) : sum
  }, 0)
}

const move = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY).toISOString().slice(0, 10)

/** The booking week a day belongs to: arrival and departure are on Saturday. */
export function weekOf(iso: string): Stay {
  const start = move(iso, -((new Date(iso).getUTCDay() + 1) % 7))
  return { start, end: move(start, 7) }
}

/** Selection after tapping a week: neighbours join, the same week again clears, any other starts over. */
export function pickWeek(picked: Stay | null, week: Stay): Stay | null {
  if (!picked) return week
  if (week.start === picked.start && week.end === picked.end) return null
  if (week.start === picked.end) return { start: picked.start, end: week.end }
  if (week.end === picked.start) return { start: week.start, end: picked.end }
  return week
}

/** The stay a villa has on a day, and the first one after it. */
export function aroundDay(stays: Stay[], iso: string): { now: Stay | null; next: Stay | null } {
  const sorted = [...stays].sort(byStart)
  return {
    now: sorted.find((s) => s.start <= iso && iso < s.end) ?? null,
    next: sorted.find((s) => s.start > iso) ?? null,
  }
}

export interface Movement {
  date: string
  villaId: string
  kind: 'arrival' | 'departure'
}

/** Arrivals and departures from a day on, soonest first; on the same day guests leave before others come. */
export function movements(all: Record<string, Stay[]>, from: string): Movement[] {
  return Object.entries(all)
    .flatMap(([villaId, stays]) =>
      stays.flatMap((s): Movement[] => [
        { date: s.start, villaId, kind: 'arrival' },
        { date: s.end, villaId, kind: 'departure' },
      ]),
    )
    .filter((m) => m.date >= from)
    .sort((a, b) => a.date.localeCompare(b.date) || b.kind.localeCompare(a.kind) || a.villaId.localeCompare(b.villaId))
}
