import { useEffect, useRef, useState } from 'react'
import { shownVillas } from '../data/collection'
import type { ListId } from '../data/lists'
import type { FromSite, Pick, ToSite } from '../edit/frame'
import { savedContent } from './api'
import { ContactSheet } from './ContactSheet'
import type { Section } from './describe'
import { ListSheet } from './ListSheet'
import { MentionsSheet, PackageSheet } from './PackageSheet'
import type { PanelApi } from './Panel'
import { PictureSheet } from './PictureSheet'
import { Sheet } from './Sheet'
import { TextSheet } from './TextSheet'
import { MapSheet, PhotosSheet } from './VillaExtras'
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
const HERE = ['villas', 'contact', 'texts', 'collection', 'lists', 'packages', 'pictures'] as const satisfies readonly Section[]
/** Forms reached from another form instead of from the site. */
type Open = Pick | { kind: 'list'; list: ListId } | { kind: 'mentions' }
const SAVE_FIRST = 'Önce “Kaydet” ya da “Vazgeç” deyin.'

/** The site itself, on which everything is changed by tapping it (the other half: src/edit/frame.ts). */
export function SiteScreen({ api, hidden, villaId }: { api: PanelApi; hidden: boolean; villaId?: string }) {
  const PAGES = pagesOf(shownVillas(api.saved.villas.value, api.saved.collection.value).map((v) => v.id))
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState('/')
  const [pick, setPick] = useState<Open | null>(null)
  /** Going through the texts that mention the packages: closing one leads back to the list. */
  const [checking, setChecking] = useState(false)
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
        // The list of mentions leads to texts on other pages.
        setPick((p) => (p?.kind === 'mentions' ? p : null))
      } else if (e.data.bd === 'locked') setNudge(SAVE_FIRST)
      else if (e.data.bd === 'nothing') setNudge(NOT_HERE)
      else if (e.data.bd === 'pick') {
        setNudge(null)
        setChecking(false)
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

  const slide = pick?.kind === 'picture' ? pick.slot : undefined
  const content = JSON.stringify({ ...savedContent(api.saved), ...Object.fromEntries(HERE.map((s) => [s, api.draftOf(s)])), slide })
  useEffect(() => {
    if (ready) tell({ bd: 'draft', content: JSON.parse(content) as Record<string, unknown> })
  }, [ready, content])

  const locked = HERE.some((s) => api.isDirty(s))
  useEffect(() => {
    tell({ bd: 'lock', on: locked })
  }, [locked, ready])

  // "Düzenle" in the list of villas.
  useEffect(() => {
    if (ready && villaId) tell({ bd: 'go', path: `/villalar/${villaId}` })
  }, [ready, villaId])

  const close = () => {
    setPick(checking && pick?.kind !== 'mentions' ? { kind: 'mentions' } : null)
    if (pick?.kind === 'mentions') setChecking(false)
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
      {pick?.kind === 'text' && <TextSheet key={pick.path} api={api} path={pick.path} onClose={close} onList={(list) => setPick({ kind: 'list', list })} />}
      {pick?.kind === 'list' && <ListSheet key={pick.list} api={api} list={pick.list} onClose={close} />}
      {pick?.kind === 'package' && <PackageSheet key={pick.id} api={api} id={pick.id} onClose={close} onOpen={(id) => setPick({ kind: 'package', id })} onMentions={() => { setChecking(true); setPick({ kind: 'mentions' }) }} />}
      {pick?.kind === 'mentions' && <MentionsSheet api={api} onClose={close} onOpen={(path) => setPick({ kind: 'text', path })} />}
      {pick?.kind === 'picture' && <PictureSheet key={pick.slot} api={api} slot={pick.slot} onClose={close} onOpen={(slot) => setPick({ kind: 'picture', slot })} />}
      {pick?.kind === 'villa' && <VillaSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'map' && <MapSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'photos' && <PhotosSheet key={pick.villaId} api={api} villaId={pick.villaId} onClose={close} />}
      {pick?.kind === 'contact' && <ContactSheet api={api} onClose={close} />}
      {pick?.kind === 'photo' && (
        <Sheet title="Fotoğraf" onClose={close}>
          <img className="sheet-photo" src={pick.src} alt="" />
          <p className="hint">Bu fotoğraf bir villanın kapağı. Villanın kendi sayfasında, fotoğraflarına dokunarak değiştirebilirsiniz.</p>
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
