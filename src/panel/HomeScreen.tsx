import { addDays, formatDate, todayISO } from '../dates'
import { villaCover } from '../data/media'
import type { Stay } from '../data/occupancy'
import { aroundDay, bookedNights, movements, nights, weekOf } from '../data/stays'
import { stayLabel } from './describe'
import { NAMES, useHistory, when } from './history'
import type { PanelApi } from './Panel'

const WEEKS = 40
/** The share of booked nights is counted over this many days. */
const AHEAD = 90

const dayMonth = (iso: string) => formatDate(iso, 'tr', { year: undefined })

/** Each villa as it stands today. */
function Today({ api, today }: { api: PanelApi; today: string }) {
  return (
    <section aria-labelledby="bugun">
      <h2 id="bugun" className="sr-only">Villalar bugün</h2>
      <ul className="doors">
        {Object.entries(api.saved.occupancy.value).map(([id, stays]) => {
          const { now, next } = aroundDay(stays, today)
          const cover = villaCover(id)
          return (
            <li key={id}>
              <a href={`#doluluk/${id}`} className={now ? 'door is-full' : 'door'} aria-label={`Villa ${id}, bugün ${now ? 'dolu' : 'boş'}`}>
                <img src={cover?.thumb ?? cover?.src ?? undefined} alt="" loading="lazy" style={{ objectPosition: cover?.focus }} />
                <span className="door-no">{id}</span>
                <span className="door-state">{now ? 'Dolu' : 'Boş'}</span>
                <span className="door-next">{now ? `Çıkış ${dayMonth(now.end)}` : next ? `Giriş ${dayMonth(next.start)}` : 'Dolu tarih yok'}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Every villa's coming weeks on one line, like the wall planner of a holiday office. */
function Season({ api, today }: { api: PanelApi; today: string }) {
  const first = weekOf(today).start
  const weeks: Stay[] = Array.from({ length: WEEKS }, (_, i) => ({ start: addDays(first, i * 7), end: addDays(first, i * 7 + 7) }))
  const all: Stay = { start: first, end: weeks[WEEKS - 1].end }
  const at = (iso: string) => `${(nights({ start: first, end: iso }) / (WEEKS * 7)) * 100}%`

  const villas = Object.values(api.saved.occupancy.value)
  const booked = villas.reduce((sum, stays) => sum + bookedNights(stays, { start: today, end: addDays(today, AHEAD) }), 0)

  return (
    <section className="card season" aria-labelledby="haftalar">
      <div className="card-head">
        <h2 id="haftalar">Villaların haftaları</h2>
        <p>Önümüzdeki {AHEAD} günde doluluk: <strong>%{Math.round((booked / (villas.length * AHEAD)) * 100)}</strong></p>
      </div>
      <div className="season-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Villa</span></th>
              {weeks.map((w, i) => {
                const newMonth = i === 0 || w.start.slice(0, 7) !== weeks[i - 1].start.slice(0, 7)
                return (
                  <th key={w.start} scope="col">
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
      <p className="season-key"><i className="key is-full" /> Dolu <i className="key" /> Boş <span>Değiştirmek için haftaya dokunun.</span></p>
    </section>
  )
}

function Movements({ api, today }: { api: PanelApi; today: string }) {
  const coming = movements(api.saved.occupancy.value, today).slice(0, 6)
  return (
    <section className="card" aria-labelledby="giris-cikis">
      <div className="card-head"><h2 id="giris-cikis">Yaklaşan giriş ve çıkışlar</h2></div>
      {coming.length === 0 ? (
        <p className="empty">Yaklaşan giriş yok. <a href="#doluluk">Dolu tarih ekleyin</a></p>
      ) : (
        <ul className="lines">
          {coming.map((m) => (
            <li key={m.villaId + m.kind + m.date}>
              <a href={`#doluluk/${m.villaId}`}>
                <time dateTime={m.date}>{m.date === today ? 'Bugün' : formatDate(m.date, 'tr', { year: undefined, month: 'short', weekday: 'short' })}</time>
                <span>Villa {m.villaId}</span>
                <span className={`move is-${m.kind}`}>{m.kind === 'arrival' ? 'Giriş' : 'Çıkış'}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Latest({ api }: { api: PanelApi }) {
  const rows = useHistory(api)
  return (
    <section className="card" aria-labelledby="son">
      <div className="card-head">
        <h2 id="son">Son değişiklikler</h2>
        <a href="#gecmis">Geçmişi aç</a>
      </div>
      {rows === 'loading' && <p className="empty" role="status">Kayıtlar getiriliyor…</p>}
      {rows === 'failed' && <p className="empty">Kayıtlar getirilemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.</p>}
      {Array.isArray(rows) && rows.length === 0 && <p className="empty">Henüz bir değişiklik yapılmadı. Kaydettikleriniz burada görünecek.</p>}
      {Array.isArray(rows) && rows.length > 0 && (
        <ul className="lines is-text">
          {rows.slice(0, 5).map(({ section, entry, changes }) => (
            <li key={`${section}-${entry.version}`}>
              <strong>{changes[0] ?? `${NAMES[section]} yeniden kaydedildi`}{changes.length > 1 && ` ve ${changes.length - 1} değişiklik daha`}</strong>
              <small>{when(entry.at)}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function HomeScreen({ api }: { api: PanelApi }) {
  const today = todayISO()
  return (
    <>
      <div className="title">
        <h1>Özet</h1>
        <p>{formatDate(today, 'tr', { weekday: 'long' })}</p>
      </div>
      <Today api={api} today={today} />
      <Season api={api} today={today} />
      <div className="pair">
        <Movements api={api} today={today} />
        <Latest api={api} />
      </div>
    </>
  )
}
