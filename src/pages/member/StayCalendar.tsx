import { useState } from 'react'
import { useLang } from '../../i18n/LangContext'
import { addDays, isoOf, monthLabel, overlaps, todayISO, weekdayLabels } from '../../dates'
import { IconChevronL, IconChevronR } from '../../components/Icons'

interface Props {
  year: number
  nights: number
  /** Existing own stays as half-open [start, end) ranges. */
  blocked: { start: string; end: string }[]
  value: string | null
  onChange: (iso: string) => void
}

/**
 * Month calendar. The member picks an arrival day; a stay of `nights` nights
 * is derived from it. Arrival weekday is NOT restricted (no invented rule).
 */
export function StayCalendar({ year, nights, blocked, value, onChange }: Props) {
  const { t, lang } = useLang()
  const today = todayISO()
  const initialMonth = value ? Number(value.slice(5, 7)) - 1 : today.startsWith(String(year)) ? Number(today.slice(5, 7)) - 1 : 0
  const [month, setMonth] = useState(initialMonth)
  const [hover, setHover] = useState<string | null>(null)

  const lastArrival = isoOf(year, 11, 31 - nights + 1) // stay must end by 1 Jan next year
  const firstOfMonth = new Date(Date.UTC(year, month, 1))
  const lead = (firstOfMonth.getUTCDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

  const isBlocked = (iso: string) => blocked.some((b) => iso >= b.start && iso < b.end)
  const canArrive = (iso: string) =>
    iso >= today &&
    iso >= isoOf(year, 0, 1) &&
    iso <= lastArrival &&
    !blocked.some((b) => overlaps(iso, addDays(iso, nights), b.start, b.end))

  const preview = hover && canArrive(hover) ? hover : value
  const inRange = (iso: string) => preview !== null && iso >= preview && iso <= addDays(preview, nights)

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="icon-btn" disabled={month === 0} onClick={() => setMonth((m) => m - 1)} aria-label={t.member.wizard.prevMonth}>
          <IconChevronL />
        </button>
        <span className="cal-month" aria-live="polite">{monthLabel(year, month, lang)}</span>
        <button type="button" className="icon-btn" disabled={month === 11} onClick={() => setMonth((m) => m + 1)} aria-label={t.member.wizard.nextMonth}>
          <IconChevronR />
        </button>
      </div>
      <div className="cal-grid" role="grid" onMouseLeave={() => setHover(null)}>
        {weekdayLabels(lang).map((w) => (
          <span key={w} className="cal-wd" role="columnheader">{w}</span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`l${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const iso = isoOf(year, month, i + 1)
          const ok = canArrive(iso)
          const own = isBlocked(iso)
          const range = inRange(iso)
          const cls = [
            'cal-day',
            own && 'is-own',
            range && 'in-range',
            preview === iso && 'is-start',
            preview && iso === addDays(preview, nights) && 'is-end',
            value === iso && 'is-selected',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button
              key={iso}
              type="button"
              className={cls}
              disabled={!ok}
              aria-pressed={value === iso}
              aria-label={`${iso}${own ? ` — ${t.member.wizard.yourBooking}` : ''}`}
              onMouseEnter={() => setHover(iso)}
              onFocus={() => setHover(iso)}
              onClick={() => onChange(iso)}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      <div className="cal-legend">
        <span><i className="lg lg-range" /> {t.member.wizard.selected}</span>
        <span><i className="lg lg-own" /> {t.member.wizard.yourBooking}</span>
      </div>
    </div>
  )
}
