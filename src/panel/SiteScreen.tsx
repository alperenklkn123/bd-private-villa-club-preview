import { useEffect, useRef, useState } from 'react'
import { villas } from '../data/villas'
import type { FromSite, Pick, ToSite } from '../edit/frame'
import { ContactSheet } from './ContactSheet'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'
import { TextSheet } from './TextSheet'
import { VillaSheet } from './VillaSheet'

const PAGES = [
  { path: '/', name: 'Ana sayfa' },
  { path: '/villalar', name: 'Villalarımız' },
  ...villas.map((v) => ({ path: `/villalar/${v.id}`, name: `Villa ${v.id}` })),
  { path: '/paketler', name: 'Üyelik paketleri' },
  { path: '/nasil-calisir', name: 'Nasıl çalışır?' },
  { path: '/bilgi-talebi', name: 'Bilgi talebi' },
]

/** The site itself, on which everything is changed by tapping it (the other half: src/edit/frame.ts). */
export function SiteScreen({ api, hidden }: { api: PanelApi; hidden: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState('/')
  const [pick, setPick] = useState<Pick | null>(null)
  const [nudge, setNudge] = useState(false)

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
      } else if (e.data.bd === 'locked') setNudge(true)
      else if (e.data.bd === 'pick') {
        if (e.data.pick.kind === 'calendar') window.location.hash = `takvim/${e.data.pick.villaId}`
        else setPick(e.data.pick)
      }
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  }, [])

  const content = JSON.stringify({ occupancy: api.saved.occupancy.value, villas: api.draftOf('villas'), contact: api.draftOf('contact'), texts: api.draftOf('texts') })
  useEffect(() => {
    if (ready) tell({ bd: 'draft', content: JSON.parse(content) as Record<string, unknown> })
  }, [ready, content])

  const locked = api.isDirty('texts') || api.isDirty('villas') || api.isDirty('contact')
  useEffect(() => {
    tell({ bd: 'lock', on: locked })
  }, [locked, ready])

  const close = () => {
    setPick(null)
    setNudge(false)
    tell({ bd: 'done' })
  }
  const go = (path: string) => (locked ? setNudge(true) : (close(), tell({ bd: 'go', path })))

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
      {pick?.kind === 'contact' && <ContactSheet api={api} onClose={close} />}
      {pick?.kind === 'photo' && (
        <Sheet title="Fotoğraf" onClose={close}>
          <img className="sheet-photo" src={pick.src} alt="" />
          <p className="hint">Fotoğraf değiştirme sıradaki adımda buraya geliyor.</p>
        </Sheet>
      )}
      {nudge && locked && <p className="nudge" role="alert">Önce “Kaydet” ya da “Vazgeç” deyin.</p>}
    </div>
  )
}
