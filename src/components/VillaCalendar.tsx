import { useEffect, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { isoOf, monthLabel, todayISO, weekdayLabels } from '../dates'
import { loadOccupancy, type Stay } from '../data/occupancy'
import { IconChevronL, IconChevronR } from './Icons'

/** How far ahead visitors can look, counting the current month. */
const MONTHS_AHEAD = 18

function Month({ year, month, stays, today }: { year: number; month: number; stays: Stay[]; today: string }) {
  const { t, lang } = useLang()
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7 // Monday-first
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return (
    <div className="vcal-month">
      <h3 className="vcal-name">{monthLabel(year, month, lang)}</h3>
      <div className="vcal-grid">
        {weekdayLabels(lang).map((w) => (
          <span key={w} className="vcal-wd" aria-hidden="true">{w}</span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const iso = isoOf(year, month, i + 1)
          const past = iso < today
          const full = !past && stays.some((s) => iso >= s.start && iso < s.end)
          return (
            <span
              key={iso}
              className={`vcal-day ${past ? 'is-past' : full ? 'is-full' : 'is-free'}`}
              style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
            >
              {i + 1}
              {full && <span className="sr-only"> {t.villas.calendar.full}</span>}
            </span>
          )
        })}
      </div>
    </div>
  )
}

/** Which days this villa is taken. Never shows days as free unless the data really arrived. */
export function VillaCalendar({ villaId }: { villaId: string }) {
  const { t } = useLang()
  const c = t.villas.calendar
  const [state, setState] = useState<'loading' | 'error' | Record<string, Stay[]>>('loading')
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    let live = true
    loadOccupancy().then(
      (data) => live && setState(data),
      () => live && setState('error'),
    )
    return () => {
      live = false
    }
  }, [villaId])

  const today = todayISO()
  const at = (n: number) => {
    const d = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + n, 1))
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() }
  }

  return (
    <div className="detail-block">
      <h2 className="h-sub">{c.title}</h2>
      {typeof state === 'string' ? (
        <p className="vcal-status" role="status">{state === 'error' ? c.error : c.loading}</p>
      ) : (
        <div className="vcal">
          <div className="vcal-nav">
            <button type="button" className="icon-btn" disabled={offset === 0} onClick={() => setOffset((o) => o - 1)} aria-label={c.prev}>
              <IconChevronL />
            </button>
            <button type="button" className="icon-btn" disabled={offset >= MONTHS_AHEAD - 2} onClick={() => setOffset((o) => o + 1)} aria-label={c.next}>
              <IconChevronR />
            </button>
          </div>
          <div className="vcal-months" aria-live="polite">
            {[0, 1].map((n) => {
              const m = at(offset + n)
              return <Month key={`${m.year}-${m.month}`} {...m} stays={state[villaId] ?? []} today={today} />
            })}
          </div>
          <div className="vcal-legend">
            <span><i className="vcal-key is-free" /> {c.free}</span>
            <span><i className="vcal-key is-full" /> {c.full}</span>
          </div>
          <p className="vcal-note">{c.note}</p>
        </div>
      )}
    </div>
  )
}
