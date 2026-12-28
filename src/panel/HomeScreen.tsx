import { IconChevronR } from '../components/Icons'
import { addDays, formatDate, todayISO } from '../dates'
import { bookedNights, nights, weekOf } from '../data/stays'
import type { Stay } from '../data/occupancy'
import { stayLabel, type Section } from './describe'
import type { PanelApi } from './Panel'

const WEEKS = 40

const MENU: { to: string; section?: Section; title: string; text: string }[] = [
  { to: 'doluluk', title: 'Doluluk', text: 'Haftaları dolu ya da boş yapın' },
  { to: 'villalar', section: 'villas', title: 'Villalar', text: 'Oda, banyo, kişi sayısı ve özellikler' },
  { to: 'iletisim', section: 'contact', title: 'İletişim', text: 'Telefon, WhatsApp, e-posta, Instagram, adres' },
  { to: 'gecmis', title: 'Geçmiş', text: 'Ne zaman ne değişti, eski haline döndürün' },
]

/** Every villa's coming weeks on one line, like the wall planner of a holiday office. */
function Season({ api }: { api: PanelApi }) {
  const today = todayISO()
  const first = weekOf(today).start
  const weeks: Stay[] = Array.from({ length: WEEKS }, (_, i) => ({ start: addDays(first, i * 7), end: addDays(first, i * 7 + 7) }))
  const all: Stay = { start: first, end: weeks[WEEKS - 1].end }
  const at = (iso: string) => `${(nights({ start: first, end: iso }) / (WEEKS * 7)) * 100}%`

  return (
    <section className="season" aria-label="Önümüzdeki haftalar">
      <div className="season-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Villa</span></th>
              {weeks.map((w, i) => {
                const newMonth = i === 0 || w.start.slice(0, 7) !== weeks[i - 1].start.slice(0, 7)
                return (
                  <th key={w.start} scope="col" className={newMonth ? 'is-month' : undefined}>
                    <span className="season-month">{newMonth && formatDate(w.start, 'tr', { day: undefined, year: undefined, month: 'long' })}</span>
                    {Number(w.start.slice(8))}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {Object.entries(api.saved.occupancy.value).map(([id, stays]) => (
              <tr key={id}>
                <th scope="row"><a href={`#doluluk/${id}`} aria-label={`Villa ${id} takvimi`}>{id}</a></th>
                {weeks.map((w, i) => {
                  const taken = bookedNights(stays, w)
                  return (
                    <td key={w.start}>
                      {i === 0 && (
                        <span className="season-bars" style={{ width: `calc(${WEEKS} * 100%)` }} aria-hidden="true">
                          {stays.filter((s) => s.start < all.end && s.end > all.start).map((s) => {
                            const start = s.start > all.start ? s.start : all.start
                            const end = s.end < all.end ? s.end : all.end
                            return <i key={s.start} style={{ left: at(start), width: `${(nights({ start, end }) / (WEEKS * 7)) * 100}%` }} />
                          })}
                        </span>
                      )}
                      <a href={`#doluluk/${id}/${w.start < today ? today : w.start}`} tabIndex={-1}>
                        <span className="sr-only">{stayLabel(w)}, {taken === 0 ? 'boş' : taken === 7 ? 'dolu' : `${taken} gece dolu`}</span>
                      </a>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="season-key"><i className="key is-full" /> Dolu <i className="key" /> Boş <span>Haftaya dokunun, takvimi açılsın.</span></p>
    </section>
  )
}

export function HomeScreen({ api }: { api: PanelApi }) {
  return (
    <>
      <h1>Villaların haftaları</h1>
      <Season api={api} />
      <nav className="menu" aria-label="Ana menü">
        {MENU.map((m) => (
          <a key={m.to} href={`#${m.to}`}>
            <span>
              <strong>{m.title}</strong>
              {m.section && api.isDirty(m.section) ? <em>Kaydedilmemiş değişiklik var</em> : <small>{m.text}</small>}
            </span>
            <IconChevronR width={20} height={20} />
          </a>
        ))}
      </nav>
    </>
  )
}
