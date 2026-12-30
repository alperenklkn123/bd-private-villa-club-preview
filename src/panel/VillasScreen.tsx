import { useState } from 'react'
import { allVillas, freePlace, isSoon, MAX_PLACE, oneLine, placeNamed, shownPlaces, type Collection } from '../data/collection'
import { coverOf } from '../data/media'
import { placeNames } from './describe'
import { NewVilla } from './NewVilla'
import type { PanelApi } from './Panel'

/** "villalar", "villalar/yeni/<question>", "villalar/hazir/<villa>" */
export function VillasScreen({ api, args: [part, arg] }: { api: PanelApi; args: string[] }) {
  if (part === 'yeni') return <NewVilla api={api} step={arg} />

  const c = api.saved.collection.value
  const names = placeNames(c, api.saved.texts.value)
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
      <PlannedPlaces api={api} c={c} names={names} without={Object.keys(names).filter((id) => !places.includes(id))} />
    </>
  )
}

interface PlacesProps {
  api: PanelApi
  c: Collection
  names: Record<string, string>
  /** Places that have no villa. */
  without: string[]
}

function PlannedPlaces({ api, c, names, without }: PlacesProps) {
  const [name, setName] = useState('')
  const clean = oneLine(name)
  const taken = clean ? placeNamed(clean, names) : undefined
  const listed = shownPlaces(c, allVillas(api.saved.villas.value, c)).length

  const show = (id: string, on: boolean) =>
    void api.commit('collection', { ...c, soon: { ...c.soon, [id]: on } }, `${names[id]} planlanan bölgelerde ${on ? 'görünüyor' : 'artık görünmüyor'}.`)
  const add = async () => {
    if (!clean || taken) return
    const id = freePlace(c)
    if (await api.commit('collection', { ...c, places: { ...c.places, [id]: clean }, soon: { ...c.soon, [id]: true } }, `${clean} planlanan bölgelere eklendi.`)) setName('')
  }

  return (
    <section className="card planned" aria-labelledby="planned">
      <h2 id="planned">Planlanan bölgeler</h2>
      <p className="hint">Henüz villası olmayan bölgeler. Sitede “planlanıyor” diye görünür. Adını sitede üzerine dokunarak değiştirebilirsiniz.</p>
      <ul className="rows">
        {without.map((id) => (
          <li key={id}>
            <label className="toggle">
              <span>{names[id]}</span>
              <input type="checkbox" role="switch" checked={isSoon(c, id)} disabled={api.busy || (isSoon(c, id) && listed < 2)} onChange={(e) => show(id, e.target.checked)} />
            </label>
          </li>
        ))}
      </ul>
      <form className="add-place" noValidate onSubmit={(e) => { e.preventDefault(); void add() }}>
        <div className="field">
          <label htmlFor="new-place">Yeni bölge</label>
          <input id="new-place" value={name} maxLength={MAX_PLACE} autoComplete="off" placeholder="Örnek: Bodrum, Türkiye" onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-line" disabled={!clean || !!taken || api.busy}>Bölgeyi ekle</button>
        {taken && <p className="field-error">{names[taken]} listede var.</p>}
      </form>
    </section>
  )
}
