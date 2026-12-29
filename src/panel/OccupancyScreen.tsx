import { useEffect, useRef, useState } from 'react'
import { IconChevronL, IconChevronR } from '../components/Icons'
import { addDays, formatDate, isoOf, monthLabel, todayISO } from '../dates'
import { MONTHS_AHEAD, type Stay } from '../data/occupancy'
import { addStay, bookedNights, clearRange, nights, pickWeek, weekOf } from '../data/stays'
import { stayLabel } from './describe'
import { Dock } from './Dock'
import type { PanelApi } from './Panel'
import { VillaTabs } from './VillaTabs'

const WEEKDAYS = ['Cmt', 'Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum']
const isDay = (s: string | undefined): s is string => s !== undefined && /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s))
const lengthOf = (r: Stay) => (nights(r) % 7 === 0 && nights(r) > 7 ? `${nights(r) / 7} hafta` : `${nights(r)} gece`)
/** Nights already spent can't be changed. */
const fromToday = (r: Stay, today: string): Stay => (r.start < today ? { ...r, start: today } : r)

export function OccupancyScreen({ api, ids, villaId, day }: { api: PanelApi; ids: string[]; villaId: string; day?: string }) {
  const all = api.saved.occupancy.value
  return (
    <>
      <h1>Dolu tarihler</h1>
      <VillaTabs ids={ids} current={villaId} screen="takvim" />
      <OccupancyEditor
        villaId={villaId}
        stays={all[villaId] ?? []}
        day={day}
        busy={api.busy}
        onTouch={api.clearNotice}
        save={(next, text) => api.commit('occupancy', { ...all, [villaId]: next }, text)}
      />
    </>
  )
}

interface Props {
  villaId: string
  stays: Stay[]
  day?: string
  busy: boolean
  onTouch: () => void
  save: (next: Stay[], text: string) => Promise<boolean>
}

/** One villa's calendar, also asked for when a villa is added. */
export function OccupancyEditor({ villaId, stays, day, busy, onTouch, save: keep }: Props) {
  const today = todayISO()
  const wanted = isDay(day) && day >= today ? day : null
  const [byDay, setByDay] = useState(false)
  const [picked, setPicked] = useState<Stay | null>(wanted ? fromToday(weekOf(wanted), today) : null)
  /** In "Gün" mode: the arrival day, waiting for the departure day. */
  const [arrival, setArrival] = useState<string | null>(null)

  // Opened from the planner: the week must not hide behind the bar at the bottom.
  const cal = useRef<HTMLElement>(null)
  useEffect(() => {
    const id = requestAnimationFrame(() => cal.current?.querySelector('.is-picked')?.scrollIntoView({ block: 'center' }))
    return () => cancelAnimationFrame(id)
  }, [])

  const monthsFromNow = (iso: string) =>
    (Number(iso.slice(0, 4)) - Number(today.slice(0, 4))) * 12 + Number(iso.slice(5, 7)) - Number(today.slice(5, 7))
  const lastOffset = MONTHS_AHEAD - 1
  const [offset, setOffset] = useState(wanted ? Math.min(monthsFromNow(wanted), lastOffset) : 0)
  const month = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + offset, 1))
  const [year, index] = [month.getUTCFullYear(), month.getUTCMonth()]

  const upcoming = stays.filter((s) => s.end > today)

  const weeks: Stay[] = []
  for (let w = weekOf(isoOf(year, index, 1)); w.start < isoOf(year, index + 1, 1); w = weekOf(w.end)) weeks.push(w)

  const clear = () => {
    setPicked(null)
    setArrival(null)
  }
  const tapWeek = (week: Stay) => {
    onTouch()
    setPicked(pickWeek(picked, fromToday(week, today)))
  }
  const tapDay = (iso: string) => {
    onTouch()
    if (arrival && iso > arrival) {
      setPicked({ start: arrival, end: iso })
      setArrival(null)
    } else {
      setPicked(null)
      setArrival(iso === arrival ? null : iso)
    }
  }
  const show = (s: Stay) => {
    onTouch()
    const r = fromToday(s, today)
    setArrival(null)
    setPicked(r)
    setOffset(Math.min(monthsFromNow(r.start), lastOffset))
  }

  const taken = picked ? bookedNights(stays, picked) : 0
  const free = picked ? nights(picked) - taken : 0
  const save = async (full: boolean) => {
    if (!picked) return
    const next = full ? addStay(stays, picked) : clearRange(stays, picked)
    if (await keep(next, `Villa ${villaId}, ${stayLabel(picked)} ${full ? 'dolu' : 'boş'} yapıldı.`)) clear()
  }

  const stateOf = (iso: string) => ({
    past: iso < today,
    full: stays.some((s) => iso >= s.start && iso < s.end),
    // The departure day belongs to the selection only while days are being picked.
    picked: picked ? iso >= picked.start && (iso < picked.end || (byDay && iso === picked.end)) : iso === arrival,
  })
  const dayClass = (iso: string) => {
    const s = stateOf(iso)
    return ['day', s.past && 'is-past', s.full && 'is-full', s.picked && 'is-picked', Number(iso.slice(5, 7)) !== index + 1 && 'is-other'].filter(Boolean).join(' ')
  }

  return (
    <>
      <div className="split">
        <section ref={cal} className="card cal" aria-label={`Villa ${villaId} takvimi`}>
          <div className="cal-head">
            <button type="button" className="round" disabled={offset === 0} onClick={() => setOffset(offset - 1)} aria-label="Önceki ay"><IconChevronL /></button>
            <h2 aria-live="polite">{monthLabel(year, index, 'tr')}</h2>
            <button type="button" className="round" disabled={offset >= lastOffset} onClick={() => setOffset(offset + 1)} aria-label="Sonraki ay"><IconChevronR /></button>
          </div>
          <div className="cal-days" aria-hidden="true">{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>
          {weeks.map((week) => {
            const days = Array.from({ length: 7 }, (_, i) => addDays(week.start, i))
            if (byDay) {
              return (
                <div key={week.start} className="week">
                  {days.map((iso) => {
                    const s = stateOf(iso)
                    return (
                      <button key={iso} type="button" className={dayClass(iso)} disabled={s.past} aria-pressed={s.picked} onClick={() => tapDay(iso)} aria-label={`${formatDate(iso, 'tr')}, ${s.full ? 'dolu' : 'boş'}`}>
                        {Number(iso.slice(8))}
                      </button>
                    )
                  })}
                </div>
              )
            }
            const n = bookedNights(stays, week)
            const on = picked !== null && week.end > picked.start && week.start < picked.end
            return (
              <button key={week.start} type="button" className="week" disabled={week.end <= today} aria-pressed={on} onClick={() => tapWeek(week)} aria-label={`${stayLabel(week)}, ${n === 0 ? 'boş' : n === 7 ? 'dolu' : `${n} gece dolu`}`}>
                {days.map((iso) => <span key={iso} className={dayClass(iso)}>{Number(iso.slice(8))}</span>)}
              </button>
            )
          })}
          <div className="cal-foot">
            <p className="season-key"><i className="key is-full" /> Dolu <i className="key" /> Boş</p>
            <div className="switch-two" role="group" aria-label="Seçim şekli">
              <button type="button" aria-pressed={!byDay} onClick={() => { setByDay(false); clear() }}>Hafta seç</button>
              <button type="button" aria-pressed={byDay} onClick={() => { setByDay(true); clear() }}>Gün seç</button>
            </div>
          </div>
          <p className="hint">
            {byDay
              ? 'Önce giriş gününe, sonra çıkış gününe dokunun.'
              : 'Bir satır, cumartesiden cumartesiye bir haftadır. Haftaya dokunun. Daha uzun süre için hemen yanındaki haftaya da dokunun.'}
          </p>
        </section>

        <section className="card booked">
          <h2>Villa {villaId} için dolu tarihler</h2>
          {upcoming.length === 0 ? (
            <p className="hint">Dolu tarih yok. Site bütün haftaları boş gösteriyor.</p>
          ) : (
            <ul>
              {upcoming.map((s) => (
                <li key={s.start}>
                  <button type="button" onClick={() => show(s)}>
                    <span>{stayLabel(s)}</span> <small>{lengthOf(s)}</small> <IconChevronR width={18} height={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {(picked || arrival) && (
        <Dock><div className="bar" role="region" aria-label="Seçilen tarihler">
          <p aria-live="polite">
            {picked ? <><strong>{stayLabel(picked)}</strong> <span>{lengthOf(picked)}</span></> : <><strong>Giriş {formatDate(arrival!, 'tr')}</strong> <span>Çıkış gününe dokunun</span></>}
          </p>
          <div className="bar-acts">
            <button type="button" className="btn btn-quiet" onClick={clear} disabled={busy}>Vazgeç</button>
            {picked && taken > 0 && <button type="button" className={`btn ${free === 0 ? 'btn-main' : 'btn-line'}`} disabled={busy} onClick={() => void save(false)}>Boş yap</button>}
            {picked && free > 0 && <button type="button" className="btn btn-main" disabled={busy} onClick={() => void save(true)}>Dolu yap</button>}
          </div>
        </div></Dock>
      )}
    </>
  )
}
