import { useEffect, useRef, useState } from 'react'
import { shownVillas } from '../data/collection'
import type { FromSite, Pick, ToSite } from '../edit/frame'
import { ContactSheet } from './ContactSheet'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'
import { TextSheet } from './TextSheet'
import { AboutSheet, MapSheet, PhotosSheet } from './VillaExtras'
import { VillaSheet } from './VillaSheet'

const pagesOf = (ids: string[]) => [
  { path: '/', name: 'Ana sayfa' },
  { path: '/villalar', name: 'Villalarımız' },
  ...ids.map((id) => ({ path: `/villalar/${id}`, name: `Villa ${id}` })),
  { path: '/paketler', name: 'Üyelik paketleri' },
  { path: '/nasil-calisir', name: 'Nasıl çalışır?' },
  { path: '/bilgi-talebi', name: 'Bilgi talebi' },
]

const NOT_HERE = 'Burası şimdilik buradan değişmiyor.'
const SAVE_FIRST = 'Önce “Kaydet” ya da “Vazgeç” deyin.'

/** The site itself, on which everything is changed by tapping it (the other half: src/edit/frame.ts). */
export function SiteScreen({ api, hidden, villaId }: { api: PanelApi; hidden: boolean; villaId?: string }) {
  const PAGES = pagesOf(shownVillas(api.saved.villas.value, api.saved.collection.value).map((v) => v.id))
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState('/')
  const [pick, setPick] = useState<Pick | null>(null)
  const [nudge, setNudge] = useState<string | null>(null)
  const [stuck, setStuck] = useState(false)

  const tell = (message: ToSite) => frame.current?.contentWindow?.postMessage(message, window.location.origin)

  // A form just opened: the last message would lie over its buttons.
  const { clearNotice } = api
  useEffect(() => {
    if (pick) clearNotice()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when something is tapped
  }, [pick])

  useEffect(() => {
    const listen = (e: MessageEvent<FromSite>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data.bd === 'ready') setReady(true)
      else if (e.data.bd === 'page') {
        setPage(e.data.path)
        setPick(null)
      } else if (e.data.bd === 'locked') setNudge(SAVE_FIRST)
      else if (e.data.bd === 'nothing') setNudge(NOT_HERE)
      else if (e.data.bd === 'pick') {
        setNudge(null)
        if (e.data.pick.kind === 'calendar') window.location.hash = `takvim/${e.data.pick.villaId}`
        else setPick(e.data.pick)
      }
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  }, [])

  // The site didn't open in its frame, most likely because the login ran out.
  useEffect(() => {
    if (ready) return
    const timer = window.setTimeout(() => setStuck(true), 12_000)
    return () => window.clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    if (!nudge) return
    const timer = window.setTimeout(() => setNudge(null), 4000)
    return () => window.clearTimeout(timer)
  }, [nudge])

  const content = JSON.stringify({ occupancy: api.saved.occupancy.value, villas: api.draftOf('villas'), contact: api.draftOf('contact'), texts: api.draftOf('texts'), collection: api.draftOf('collection') })
  useEffect(() => {
    if (ready) tell({ bd: 'draft', content: JSON.parse(content) as Record<string, unknown> })
  }, [ready, content])

  const locked = api.isDirty('texts') || api.isDirty('villas') || api.isDirty('contact') || api.isDirty('collection')
  useEffect(() => {
    tell({ bd: 'lock', on: locked })
  }, [locked, ready])

  // "Düzenle" in the list of villas.
  useEffect(() => {
    if (ready && villaId) tell({ bd: 'go', path: `/villalar/${villaId}` })
  }, [ready, villaId])

  const close = () => {
    setPick(null)
    setNudge(null)
    tell({ bd: 'done' })
  }
  const go = (path: string) => (locked ? setNudge(SAVE_FIRST) : (close(), tell({ bd: 'go', path })))

  return (
    <div className="site" hidden={hidden}>
      <div className="site-bar">
        <label className="page-pick">
          <span className="sr-only">Sayfa seçin</span>
          <select value={page} onChange={(e) => go(e.target.value)}>
            {PAGES.map((p) => <option key={p.path} value={p.path}>{p.name}</option>)}
          </select>
        </label>
        <p>Değiştirmek istediğiniz yere dokunun.</p>
      </div>
      <nav className="pages" aria-label="Sayfalar">
        {PAGES.map((p) => (
          <button key={p.path} type="button" aria-current={p.path === page ? 'page' : undefined} onClick={() => go(p.path)}>{p.name}</button>
        ))}
      </nav>
      <iframe ref={frame} name="bd-duzenle" title="Siteniz" src="/" />
      {pick?.kind === 'text' && <TextSheet key={pick.path} api={api} path={pick.path} onClose={close} />}
      {pick?.kind === 'villa' && <VillaSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'about' && <AboutSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'map' && <MapSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'photos' && <PhotosSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'contact' && <ContactSheet api={api} onClose={close} />}
      {pick?.kind === 'photo' && (
        <Sheet title="Fotoğraf" onClose={close}>
          <img className="sheet-photo" src={pick.src} alt="" />
          <p className="hint">Bu fotoğraf şimdilik buradan değişmiyor. Villaların fotoğraflarını villanın kendi sayfasında değiştirebilirsiniz.</p>
        </Sheet>
      )}
      {nudge && <p className="nudge" role="alert">{nudge}</p>}
      {stuck && !ready && (
        <div className="stuck" role="alert">
          <p>Site burada açılamadı. Sayfayı yenileyin; giriş isterse e-postanıza gelen kodu yazın.</p>
          <button type="button" className="btn btn-main" onClick={() => window.location.reload()}>Yenile</button>
        </div>
      )}
    </div>
  )
}
