import { allVillas } from '../data/collection'
import { coverOf } from '../data/media'
import { placeNames } from './describe'
import { NewVilla } from './NewVilla'
import type { PanelApi } from './Panel'

/** "villalar", "villalar/yeni/<question>", "villalar/hazir/<villa>" */
export function VillasScreen({ api, args: [part, arg] }: { api: PanelApi; args: string[] }) {
  if (part === 'yeni') return <NewVilla api={api} step={arg} />

  const c = api.saved.collection.value
  const names = placeNames(c)
  const villas = allVillas(api.saved.villas.value, c)
  const shown = villas.filter((v) => !c.hidden.includes(v.id))
  const places = [...new Set(villas.map((v) => v.destinationId))]
  const draft = api.saved.draft.value.villa

  if (part === 'hazir' && c.villas[arg]) {
    return (
      <div className="ready">
        <img src={coverOf(villas.find((v) => v.id === arg)!)?.thumb ?? ''} alt="" />
        <h1>Villa {arg} yayında</h1>
        <p>{names[c.villas[arg].place]} bölgesine eklendi. Ana sayfada, Villalarımız sayfasında ve kendi sayfasında görünüyor.</p>
        <a className="btn btn-main" href={`#site/${arg}`}>Sitede gör</a>
        <a className="btn btn-line" href="#villalar">Villalara dön</a>
      </div>
    )
  }

  const show = (id: string, on: boolean) =>
    void api.commit('collection', { ...c, hidden: on ? c.hidden.filter((h) => h !== id) : [...c.hidden, id].sort() }, `Villa ${id} ${on ? 'yeniden sitede' : 'siteden gizlendi'}.`)

  return (
    <>
      <div className="villas-head">
        <h1>Villalar</h1>
        {!draft && <a className="btn btn-main" href="#villalar/yeni">Yeni villa ekle</a>}
      </div>
      {draft && (
        <section className="card unfinished">
          <h2>Villa {draft.id} yarım kaldı</h2>
          <p className="hint">Sitede görünmüyor. Kaldığınız yerden devam edebilirsiniz.</p>
          <a className="btn btn-main" href="#villalar/yeni">Devam et</a>
          <button type="button" className="btn btn-quiet" disabled={api.busy} onClick={() => void api.commit('draft', { villa: null }, 'Yarım kalan villa silindi.')}>Sil</button>
        </section>
      )}
      {places.map((place) => (
        <section key={place} className="card villa-list" aria-label={names[place]}>
          <h2>{names[place]}</h2>
          <ul>
            {villas.filter((v) => v.destinationId === place).map((v) => {
              const hidden = c.hidden.includes(v.id)
              const cover = coverOf(v)
              return (
                <li key={v.id} className={hidden ? 'is-hidden' : undefined}>
                  <img src={cover?.thumb ?? cover?.src ?? ''} alt="" loading="lazy" />
                  <p><strong>Villa {v.id}</strong> <span>{hidden ? 'Gizli, sitede görünmüyor' : 'Sitede'}</span></p>
                  <span className="villa-acts">
                    {!hidden && <a className="btn btn-line btn-small" href={`#site/${v.id}`} aria-label={`Villa ${v.id} düzenle`}>Düzenle</a>}
                    {(hidden || shown.length > 1) && (
                      <button type="button" className={`btn btn-small ${hidden ? 'btn-line' : 'btn-quiet'}`} disabled={api.busy} aria-label={`Villa ${v.id} ${hidden ? 'göster' : 'gizle'}`} onClick={() => show(v.id, hidden)}>
                        {hidden ? 'Göster' : 'Gizle'}
                      </button>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
