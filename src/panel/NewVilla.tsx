import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  isTaken, isVillaId, MAX_ABOUT, MAX_PLACE, MIN_PHOTOS, newDraft, oneLine, placeNamed, withDraft, type Collection, type Draft,
} from '../data/collection'
import { destinations, toVillas, type Point } from '../data/villas'
import { aboutFromFacts } from '../i18n/collectionTexts'
import { placeNames } from './describe'
import { MapPick } from './MapPick'
import { same } from './merge'
import { OccupancyEditor } from './OccupancyScreen'
import type { PanelApi } from './Panel'
import { PhotoGrid } from './PhotoGrid'
import { Preview } from './Preview'
import { Growing } from './TextSheet'
import { VillaCounts, VillaSwitches } from './VillaFields'

const STEPS = [
  { id: 'bolge', ask: 'Villa hangi bölgede?', short: 'Bölge' },
  { id: 'numara', ask: 'Villanın numarası kaç?', short: 'Numara' },
  { id: 'foto', ask: 'Fotoğraflarını ekleyin', short: 'Fotoğraflar' },
  { id: 'buyukluk', ask: 'Villa ne kadar büyük?', short: 'Oda ve kişi sayısı' },
  { id: 'ozellik', ask: 'Villada neler var?', short: 'Özellikler' },
  { id: 'yazi', ask: 'Villayı kısaca anlatın', short: 'Tanıtım yazısı' },
  { id: 'konum', ask: 'Villa haritada nerede?', short: 'Konum' },
  { id: 'tarih', ask: 'Şimdiden dolu haftası var mı?', short: 'Dolu tarihler' },
] as const
type Step = (typeof STEPS)[number]['id']
const LAST = 'bitir'

/** Where the map opens for a place whose villas have no spot of their own yet. */
const VIEWS: Record<string, { at: Point; zoom: number }> = {
  greece: { at: { lat: 38.3, lng: 24 }, zoom: 6 },
  spain: { at: { lat: 39.9, lng: -3.6 }, zoom: 5 },
  thailand: { at: { lat: 12.5, lng: 101 }, zoom: 5 },
  bali: { at: { lat: -8.45, lng: 115.1 }, zoom: 9 },
  zanzibar: { at: { lat: -6.15, lng: 39.35 }, zoom: 9 },
  dubai: { at: { lat: 25.12, lng: 55.22 }, zoom: 10 },
}
const TURKEY = { at: { lat: 38.9, lng: 34 }, zoom: 5 }

function spotOf(place: string, c: Collection): Point | null {
  return Object.values(c.villas).find((v) => v.place === place && v.at)?.at ?? destinations.find((d) => d.id === place)?.location ?? null
}

/** The sentence the panel can write by itself. */
const written = (d: Draft) => aboutFromFacts(toVillas({ [d.id]: d.facts })[0], 'tr')

/** What keeps an answer from being complete. */
function problem(step: Step, d: Draft, c: Collection, waiting: number): string | null {
  switch (step) {
    case 'bolge':
      return d.place || oneLine(d.newPlace) ? null : 'Bir bölge seçin ya da yeni bölgenin adını yazın.'
    case 'numara':
      if (!isVillaId(d.id)) return 'Numara 3 ya da 4 rakamlı olmalı, örneğin 106.'
      return isTaken(d.id, c) ? `Villa ${d.id} zaten var. Başka bir numara yazın.` : null
    case 'foto':
      if (waiting) return 'Fotoğraflar yükleniyor. Bitince devam edebilirsiniz.'
      return d.photos.length < MIN_PHOTOS ? `En az ${MIN_PHOTOS} fotoğraf gerekiyor. Şu an ${d.photos.length} tane var.` : null
    case 'yazi':
      return oneLine(d.about) ? null : 'Villayı anlatan bir iki cümle yazın.'
    case 'konum':
      return d.at || d.noMap ? null : 'Haritayı yaklaştırıp işareti villanın üstüne getirin.'
    default:
      return null
  }
}

/** Adds a villa by asking one thing at a time. Every answer is kept, so it can be finished later, also on another device. */
export function NewVilla({ api, step }: { api: PanelApi; step?: string }) {
  const c = api.saved.collection.value
  const [d, setD] = useState<Draft>(() => {
    const kept = api.saved.draft.value.villa
    return kept ?? newDraft(c)
  })
  const [said, setSaid] = useState<string | null>(null)
  const [waiting, setWaiting] = useState(0)
  const [finished, setFinished] = useState(false)
  const names = placeNames(c)

  const open = STEPS.filter((s) => !d.done.includes(s.id) || problem(s.id, d, c, 0))
  const now = step === LAST ? LAST : (STEPS.find((s) => s.id === step)?.id ?? open[0]?.id ?? LAST)
  const at = now === LAST ? STEPS.length : STEPS.findIndex((s) => s.id === now)

  const set = (patch: Partial<Draft>) => {
    setSaid(null)
    setD((was) => {
      const next = { ...was, ...patch }
      // The sentence written for them keeps up with the numbers in it.
      if (was.about && was.about === written(was) && patch.about === undefined) next.about = written(next)
      return next
    })
  }
  const changePhotos = useCallback((next: (now: string[]) => string[]) => {
    setSaid(null)
    setD((was) => ({ ...was, photos: next(was.photos) }))
  }, [])

  // Kept a moment after the last change; one try per change, so a lost connection isn't asked again and again.
  const tried = useRef('')
  const { busy } = api
  const started = d.done.length > 0 || d.photos.length > 0
  const keep = () => {
    tried.current = JSON.stringify(d)
    return api.commit('draft', { villa: d }, '')
  }
  useEffect(() => {
    if (finished || busy || !started || tried.current === JSON.stringify(d) || same(d, api.saved.draft.value.villa)) return
    const timer = window.setTimeout(() => void keep(), 900)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of the answers starts it
  }, [d, busy, finished, started])

  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [now])

  const go = (to: string) => {
    window.location.hash = `villalar/yeni/${to}`
  }
  const forward = () => {
    if (now === LAST) return
    const wrong = problem(now, d, c, waiting)
    if (wrong) return setSaid(wrong)
    const patch: Partial<Draft> = { done: [...new Set([...d.done, now])] }
    if (now === 'bolge' && !d.place) {
      // Typed by hand, but it is one the club has: no second "Kalkan".
      const known = placeNamed(d.newPlace, names)
      if (known) Object.assign(patch, { place: known, newPlace: '', at: spotOf(known, c) })
    }
    set(patch)
    api.clearNotice()
    go(STEPS[at + 1]?.id ?? LAST)
  }
  const back = () => {
    setSaid(null)
    api.clearNotice()
    if (at > 0) go(STEPS[at - 1].id)
    else window.location.hash = 'villalar'
  }
  const leave = async () => {
    if (!started || same(d, api.saved.draft.value.villa) || (await keep())) window.location.hash = 'villalar'
  }
  const publish = async () => {
    const occupancy = api.saved.occupancy.value
    if (!same(d.stays, occupancy[d.id] ?? []) && !(await api.commit('occupancy', { ...occupancy, [d.id]: d.stays }, ''))) return
    if (!(await api.commit('collection', withDraft(c, d), ''))) return
    setFinished(true)
    await api.commit('draft', { villa: null }, '')
    window.location.hash = `villalar/hazir/${d.id}`
  }

  const pickPlace = (place: string) => set({ place, newPlace: '', at: spotOf(place, c), noMap: false })
  const place = d.place ? names[d.place] : oneLine(d.newPlace)

  let body: ReactNode
  if (now === 'bolge') {
    body = (
      <>
        <div className="choices" role="radiogroup" aria-label="Bölge">
          {Object.entries(names).map(([id, name]) => (
            <label key={id}>
              <input type="radio" name="place" checked={d.place === id} onChange={() => pickPlace(id)} />
              <span>{name}</span>
            </label>
          ))}
        </div>
        <div className="field">
          <label htmlFor="new-place">Listede yoksa yeni bölgenin adı</label>
          <input id="new-place" value={d.newPlace} maxLength={MAX_PLACE} placeholder="Örneğin: Bodrum, Türkiye" autoComplete="off" onChange={(e) => set({ newPlace: e.target.value, place: '', at: null, noMap: false })} />
        </div>
      </>
    )
  } else if (now === 'numara') {
    body = (
      <div className="field number-field">
        <label htmlFor="number">Villa</label>
        <input id="number" inputMode="numeric" value={d.id} maxLength={4} autoComplete="off" onChange={(e) => set({ id: e.target.value.replace(/\D/g, '') })} />
        <p className="hint">Sıradaki boş numarayı yazdık. İsterseniz değiştirin.</p>
      </div>
    )
  } else if (now === 'foto') {
    body = (
      <>
        <p className="hint">En az {MIN_PHOTOS} fotoğraf ekleyin. İlk fotoğraf kapak olur, villanın dışını gösteren bir fotoğraf en iyisidir.</p>
        <PhotoGrid villaId={d.id} photos={d.photos} change={changePhotos} onWaiting={setWaiting} />
      </>
    )
  } else if (now === 'buyukluk') body = <VillaCounts facts={d.facts} change={(facts) => set({ facts })} />
  else if (now === 'ozellik') {
    body = (
      <>
        <p className="hint">Villada olanları açın. Kapalı kalanlar sitede yazmaz.</p>
        <VillaSwitches facts={d.facts} change={(facts) => set({ facts })} />
      </>
    )
  } else if (now === 'yazi') {
    body = (
      <div className="field">
        <label htmlFor="about">Villa {d.id} hakkında</label>
        <Growing id="about" value={d.about} invalid={said !== null} max={MAX_ABOUT} onChange={(about) => set({ about })} />
        <p className="hint">Türkçe yazın. Diğer dillerde villanın bilgilerinden kısa bir cümle görünür.</p>
        {d.about !== written(d) && <button type="button" className="text-btn" onClick={() => set({ about: written(d) })}>{d.about ? 'Hazır cümleyle değiştir' : 'Benim için yaz'}</button>}
      </div>
    )
  } else if (now === 'konum') {
    const view = d.at ? { at: d.at, zoom: 16 } : (VIEWS[d.place] ?? TURKEY)
    body = (
      <>
        {d.noMap ? (
          <p>Villanın sayfasında harita görünmeyecek.</p>
        ) : (
          <MapPick key={place} start={view.at} zoom={view.zoom} place={place} onPick={(spot) => set({ at: spot })} />
        )}
        <button type="button" className="text-btn" onClick={() => set({ noMap: !d.noMap })}>{d.noMap ? 'Haritada göster' : 'Konumu sitede gösterme'}</button>
      </>
    )
  } else if (now === 'tarih') {
    body = (
      <>
        <p className="hint">Dolu haftaları işaretleyin. Yoksa olduğu gibi devam edin, sonra da ekleyebilirsiniz.</p>
        <OccupancyEditor villaId={d.id} stays={d.stays} busy={busy} onTouch={api.clearNotice} save={(stays) => { set({ stays }); return Promise.resolve(true) }} />
      </>
    )
  } else if (open.length > 0) {
    body = (
      <>
        <p>Yayınlamadan önce şunlar kaldı:</p>
        <ul className="todo">
          {open.map((s) => <li key={s.id}><button type="button" onClick={() => go(s.id)}>{s.short}</button></li>)}
        </ul>
      </>
    )
  } else {
    body = (
      <>
        <p className="hint">Sayfanın tamamını kaydırıp bakın. Bir yanlış varsa “Geri” ile düzeltin. “Yayınla” demeden kimse görmez.</p>
        <Preview path={`/villalar/${d.id}`} content={{ occupancy: { ...api.saved.occupancy.value, [d.id]: d.stays }, villas: api.saved.villas.value, contact: api.saved.contact.value, texts: api.saved.texts.value, collection: withDraft(c, d) }} />
      </>
    )
  }

  return (
    <div className="wizard">
      <header className="wizard-top">
        <p>{now === LAST ? 'Son adım' : `${at + 1} / ${STEPS.length}`}</p>
        <progress max={STEPS.length} value={at} aria-label="İlerleme" />
        <button type="button" className="text-btn" disabled={busy && finished} onClick={() => void leave()}>Kaydedip çık</button>
      </header>
      <h1 ref={heading} tabIndex={-1}>{now === LAST ? (open.length ? 'Az kaldı' : `Villa ${d.id} hazır`) : STEPS[at].ask}</h1>
      <div className="wizard-body">{body}</div>
      <div className="wizard-bar">
        {said && <p className="field-error" role="alert">{said}</p>}
        <button type="button" className="btn btn-quiet" onClick={back}>Geri</button>
        {now === LAST
          ? <button type="button" className="btn btn-main" disabled={open.length > 0 || busy} onClick={() => void publish()}>{busy ? 'Kaydediliyor…' : 'Yayınla'}</button>
          : <button type="button" className="btn btn-main" onClick={forward}>Devam</button>}
      </div>
    </div>
  )
}
