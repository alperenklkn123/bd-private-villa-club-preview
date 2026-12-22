import { useMemo, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { localeOf, type Lang } from '../i18n/lang'
import { getPackage, packages, type PackageId } from '../data/packages'
import { addDays, formatDate, isoOf, toUTC } from '../dates'

/** The planner shows next year, so the sample never offers weeks that have passed. */
const YEAR = new Date().getFullYear() + 1
const NIGHTS = 7

type Week = { start: string; end: string; day: number }

/** Holiday weeks run Saturday to Saturday (the club's check-in day), grouped by the month they start in. */
function weeksByMonth(year: number): Week[][] {
  const months: Week[][] = Array.from({ length: 12 }, () => [])
  const jan1 = isoOf(year, 0, 1)
  const offset = (6 - new Date(toUTC(jan1)).getUTCDay() + 7) % 7 // days to the first Saturday
  for (let start = addDays(jan1, offset); start.startsWith(String(year)); start = addDays(start, 7)) {
    const month = Number(start.slice(5, 7)) - 1
    months[month].push({ start, end: addDays(start, NIGHTS), day: Number(start.slice(8, 10)) })
  }
  return months
}

/** "21 – 28 Haziran" within a month, "28 Haz – 5 Tem" across two. */
function weekRange(start: string, end: string, lang: Lang) {
  const sameMonth = start.slice(0, 7) === end.slice(0, 7)
  const d = (iso: string, month: 'short' | 'long' | undefined) =>
    formatDate(iso, lang, { day: 'numeric', month, year: undefined })
  // German writes the day as an ordinal: "21. – 28. Juni"
  const firstDay = `${Number(start.slice(8, 10))}${lang === 'de' ? '.' : ''}`
  return sameMonth ? `${firstDay} – ${d(end, 'long')}` : `${d(start, 'short')} – ${d(end, 'short')}`
}

/** A sample selection so the planner opens looking alive (Gold: early summer and early autumn). */
function sampleWeeks(months: Week[][]) {
  return [months[5][2]?.start, months[8][1]?.start].filter(Boolean) as string[]
}

export function WeekPlanner() {
  const { t, lang } = useLang()
  const p = t.ui.planner
  const months = useMemo(() => weeksByMonth(YEAR), [])
  const [pkgId, setPkgId] = useState<PackageId>('gold')
  const [picked, setPicked] = useState<string[]>(() => sampleWeeks(months))

  const pkg = getPackage(pkgId)
  const max = pkg.weeksPerYear
  const sorted = [...picked].sort()
  const isFull = picked.length >= max

  const toggle = (start: string) => {
    setPicked((cur) => {
      if (cur.includes(start)) return cur.filter((s) => s !== start)
      // When full, the earliest pick gives way to the new one.
      const next = [...cur, start]
      return next.length > max ? next.slice(next.length - max) : next
    })
  }

  const choosePkg = (id: PackageId) => {
    setPkgId(id)
    const limit = getPackage(id).weeksPerYear
    setPicked((cur) => (cur.length > limit ? cur.slice(cur.length - limit) : cur))
  }

  const monthName = (m: number) =>
    new Intl.DateTimeFormat(localeOf(lang), { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(YEAR, m, 1)),
    )

  return (
    <section className="planner">
      <div className="container planner-inner">
        <div className="planner-side">
          <div data-reveal>
            <p className="label on-dark">{p.eyebrow}</p>
            <h2 className="display planner-title">{p.title}</h2>
            <p className="planner-text">{p.text}</p>
          </div>

          <div className="planner-pkgs" role="radiogroup" aria-label={t.packages.title} data-reveal>
            {packages.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={pkgId === x.id}
                className={`planner-pkg pkg-accent-${x.id} ${pkgId === x.id ? 'active' : ''}`}
                onClick={() => choosePkg(x.id)}
              >
                <span className="planner-pkg-name">{x.name}</span>
                <span className="planner-pkg-weeks">{t.common.perYear(x.weeksPerYear)}</span>
              </button>
            ))}
          </div>

          <div className="planner-summary" data-reveal>
            <div className="planner-count">
              <span className="planner-dots" aria-hidden="true">
                {Array.from({ length: max }, (_, i) => (
                  <i key={i} className={i < picked.length ? 'on' : ''} />
                ))}
              </span>
              <span aria-live="polite">{p.selected(picked.length, max)}</span>
            </div>

            {sorted.length > 0 ? (
              <ul className="planner-list">
                {sorted.map((s) => (
                  <li key={s}>
                    <span>{weekRange(s, addDays(s, NIGHTS), lang)}</span>
                    <button type="button" className="planner-remove" onClick={() => toggle(s)} aria-label={`${p.clear}: ${weekRange(s, addDays(s, NIGHTS), lang)}`}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="planner-hint">{p.hint}</p>
            )}
            {isFull && <p className="planner-hint planner-hint-full">{p.full}</p>}

            <p className="planner-total">{p.fiveYears(pkg.weeksPerYear * pkg.termYears)}</p>

            <div className="planner-actions">
              <Link to={`/bilgi-talebi?paket=${pkgId}`} className="btn btn-pill btn-gold">
                {p.cta}
              </Link>
              {picked.length > 0 && (
                <button type="button" className="planner-clear" onClick={() => setPicked([])}>
                  {p.clear}
                </button>
              )}
            </div>
            <p className="planner-note">{p.note}</p>
          </div>
        </div>

        <div className="planner-calendar" data-reveal>
          <p className="planner-year">{p.year(YEAR)}</p>
          <div className="planner-months">
            {months.map((weeks, m) => (
              <div key={m} className="planner-month">
                <span className="planner-month-name">{monthName(m)}</span>
                <div className="planner-weeks">
                  {weeks.map((w) => {
                    const on = picked.includes(w.start)
                    const range = weekRange(w.start, w.end, lang)
                    return (
                      <button
                        key={w.start}
                        type="button"
                        className={`planner-week ${on ? 'on' : ''}`}
                        aria-pressed={on}
                        aria-label={p.week(range)}
                        title={range}
                        onClick={() => toggle(w.start)}
                      >
                        {w.day}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
