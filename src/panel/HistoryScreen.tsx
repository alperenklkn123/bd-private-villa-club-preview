import { useState } from 'react'
import type { HistoryEntry } from './api'
import { defaults, type Section } from './describe'
import { NAMES, SECTIONS, useHistory, when } from './history'
import { same } from './merge'
import type { PanelApi } from './Panel'

export function HistoryScreen({ api }: { api: PanelApi }) {
  const rows = useHistory(api)
  const [asking, setAsking] = useState<string | null>(null)

  const back = async (section: Section, entry: HistoryEntry) => {
    const ok = await api.restore(section, entry.version, `${NAMES[section]} ${when(entry.at)} haline döndü.`)
    if (ok) setAsking(null)
  }

  // The state before the first save is no record of its own.
  const changed = SECTIONS.filter((s) => api.saved[s].version > 0 && !same(api.saved[s].value, defaults[s]))
  const toFirst = (section: Section) => api.commit(section, defaults[section], `${NAMES[section]} ilk haline döndü.`)

  return (
    <>
      <h1>Geçmiş</h1>
      {rows === 'loading' && <p className="hint" role="status">Kayıtlar getiriliyor…</p>}
      {rows === 'failed' && <p className="hint" role="alert">Kayıtlar getirilemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.</p>}
      {Array.isArray(rows) && rows.length === 0 && <p className="hint">Henüz bir değişiklik yapılmadı. Kaydettiğiniz her şey burada görünecek.</p>}
      {Array.isArray(rows) && rows.length > 0 && (
        <ol className="card log">
          {rows.map(({ section, entry, changes }) => {
            const key = `${section}-${entry.version}`
            const now = entry.version === api.saved[section].version
            const later = api.saved[section].version - entry.version
            return (
              <li key={key}>
                <p className="log-when">{when(entry.at)}, {entry.by}</p>
                <h2>{NAMES[section]}</h2>
                {entry.restoredFrom !== null && <p>Eski bir hale dönüldü.</p>}
                {changes.length > 0 ? <ul>{changes.map((c) => <li key={c}>{c}</li>)}</ul> : <p>Bilgiler aynı kaldı.</p>}
                {now ? (
                  <p className="log-now">Sitede şu an bu var</p>
                ) : asking === key ? (
                  <div className="log-ask">
                    <p>{NAMES[section]} bu kayıttaki haline döner. Sonradan yapılan {later} kayıt siteden kalkar ama burada durur.</p>
                    <button type="button" className="btn btn-quiet" disabled={api.busy} onClick={() => setAsking(null)}>Vazgeç</button>
                    <button type="button" className="btn btn-main" disabled={api.busy} onClick={() => void back(section, entry)}>Bu hale dön</button>
                  </div>
                ) : (
                  <button type="button" className="btn btn-line btn-small" onClick={() => setAsking(key)}>Bu hale dön</button>
                )}
              </li>
            )
          })}
        </ol>
      )}
      {Array.isArray(rows) && changed.length > 0 && (
        <section className="card first-state">
          <h2>Panelden önceki hal</h2>
          <p className="hint">Sitenin, panelde hiçbir şey değişmeden önceki bilgilerine döner. Kayıtlar burada durur.</p>
          {changed.map((s) => (
            <button key={s} type="button" className="btn btn-line btn-small" disabled={api.busy} onClick={() => void toFirst(s)}>{NAMES[s]} ilk hale dönsün</button>
          ))}
        </section>
      )}
    </>
  )
}
