import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { IconArrow, IconClose } from '../components/Icons'
import { loadContent, restoreVersion, saveSection, whoAmI, type Answer, type Reason, type Saved } from './api'
import { ContactScreen } from './ContactScreen'
import type { Content, Section } from './describe'
import { Dock } from './Dock'
import { HistoryScreen } from './HistoryScreen'
import { HomeScreen } from './HomeScreen'
import { merge, same } from './merge'
import { Nav, SCREENS } from './Nav'
import { OccupancyScreen } from './OccupancyScreen'
import { VillasScreen } from './VillasScreen'

/** The address after "#", e.g. "doluluk/101/2027-01-09". */
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const getRoute = () => window.location.hash.slice(1)

/** An unknown address opens the summary. */
const screenOf = (name: string) => SCREENS.find((s) => s.to === name) ?? SCREENS[0]

const REASONS: Record<Reason, string> = {
  login: 'Oturumunuz kapanmış. Yeni sekmede girip buraya dönün, sonra yeniden deneyin.',
  conflict: 'Bu bölümü az önce başka biri değiştirdi. Güncel hali yüklendi, sizin değişikliğiniz de duruyor. Kontrol edip yeniden kaydedin.',
  value: 'Bu bilgi kaydedilmedi, çünkü içinde geçersiz bir değer var.',
  down: 'Kaydedilemedi. İnternet bağlantınızı kontrol edip yeniden deneyin.',
}

export interface Notice {
  kind: 'saved' | 'error'
  text: string
  login?: boolean
  undo?: () => void
}

/** Edits not saved yet, kept while moving between screens. */
type Drafts = { [S in Section]?: { base: Saved[S]; value: Content[S] } }

export interface PanelApi {
  saved: Saved
  busy: boolean
  /** Saves at once; true when it worked. */
  commit: <S extends Section>(section: S, value: Content[S], text: string) => Promise<boolean>
  restore: (section: Section, version: number, text: string) => Promise<boolean>
  draftOf: <S extends Section>(section: S) => Content[S]
  isDirty: (section: Section) => boolean
  edit: <S extends Section>(section: S, value: Content[S]) => void
  discard: (section: Section) => void
  clearNotice: () => void
}

export function Panel() {
  const [name, ...args] = useSyncExternalStore(subscribe, getRoute).split('/')
  const { to: screen, title } = screenOf(name)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [failed, setFailed] = useState<Reason | null>(null)
  const [drafts, setDrafts] = useState<Drafts>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState<string | null>(null)
  const working = useRef(false)

  const refresh = useCallback(async () => {
    const res = await loadContent()
    if (res.ok) {
      setSaved(res.data)
      setFailed(null)
    } else setFailed(res.reason)
    return res
  }, [])

  useEffect(() => {
    const start = async () => {
      await refresh()
      setEmail(await whoAmI())
    }
    void start()
  }, [refresh])

  // Back on the phone after hours: show what is on the site now.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !working.current) void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [refresh])

  const unsaved = saved !== null && Object.values(drafts).some((d) => d !== undefined && !same(d.value, d.base.value))
  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const route = [screen, ...args].join('/')
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${title}, BD Private Villa Club yönetim`
  }, [title])
  const lastScreen = useRef(screen)
  useEffect(() => {
    if (lastScreen.current !== screen) setNotice(null)
    lastScreen.current = screen
  }, [screen, route])

  if (!saved) {
    return (
      <Shell>
        {failed ? (
          <div className="blocked" role="alert">
            <h1>{failed === 'login' ? 'Giriş gerekiyor' : 'Panel şu an açılamıyor'}</h1>
            <p>
              {failed === 'login'
                ? 'Sayfayı yenileyin ve e-postanıza gelen kodla girin.'
                : 'Site çalışmaya devam ediyor. İnternet bağlantınızı kontrol edip yeniden deneyin.'}
            </p>
            <button type="button" className="btn btn-main" onClick={() => window.location.reload()}>Yeniden dene</button>
          </div>
        ) : (
          <p className="boot" role="status">Yönetim açılıyor…</p>
        )}
      </Shell>
    )
  }

  function accept<S extends Section>(section: S, next: Saved[S]) {
    setSaved((s) => s && { ...s, [section]: next })
    setDrafts((d) => ({ ...d, [section]: undefined }))
  }

  /** One save at a time; explains every failure. */
  async function run<S extends Section>(section: S, work: () => Promise<Answer<Saved[S]>>, done: (next: Saved[S]) => Notice): Promise<boolean> {
    if (working.current) return false
    working.current = true
    setBusy(true)
    setNotice(null)
    const res = await work()
    if (res.ok) {
      accept(section, res.data)
      setNotice(done(res.data))
    } else {
      if (res.reason === 'conflict') {
        const fresh = await refresh()
        if (fresh.ok) {
          setDrafts((d) => {
            const draft = d[section]
            if (!draft) return d
            const base = fresh.data[section]
            return { ...d, [section]: { base, value: merge(draft.base.value, draft.value, base.value) } }
          })
        }
      }
      setNotice({ kind: 'error', text: REASONS[res.reason], login: res.reason === 'login' })
    }
    working.current = false
    setBusy(false)
    return res.ok
  }

  const undoTo = <S extends Section>(section: S, before: Content[S], version: number) => () => {
    void run(section, () => saveSection(section, version, before), () => ({ kind: 'saved', text: 'Geri alındı. Site eski haline döndü.' }))
  }

  const api: PanelApi = {
    saved,
    busy,
    commit: (section, value, text) => {
      const base = drafts[section]?.base ?? saved[section]
      return run(section, () => saveSection(section, base.version, value), (next) => ({
        kind: 'saved', text, undo: undoTo(section, base.value as Content[typeof section], next.version),
      }))
    },
    restore: (section, version, text) => {
      const before = saved[section]
      return run(section, () => restoreVersion(section, before.version, version), (next) => ({
        kind: 'saved', text, undo: undoTo(section, before.value, next.version),
      }))
    },
    draftOf: <S extends Section>(section: S) => (drafts[section]?.value ?? saved[section].value) as Content[S],
    isDirty: (section) => {
      const d = drafts[section]
      return d !== undefined && !same(d.value, d.base.value)
    },
    edit: (section, value) => {
      setNotice(null)
      setDrafts((d) => ({ ...d, [section]: { base: d[section]?.base ?? saved[section], value } }))
    },
    discard: (section) => {
      setNotice(null)
      setDrafts((d) => ({ ...d, [section]: undefined }))
    },
    clearNotice: () => setNotice(null),
  }

  const villaId = args[0] !== undefined && Object.hasOwn(saved.villas.value, args[0]) ? args[0] : Object.keys(saved.villas.value)[0]
  let page: ReactNode
  if (screen === 'doluluk') page = <OccupancyScreen key={route} api={api} villaId={villaId} day={args[1]} />
  else if (screen === 'villalar') page = <VillasScreen api={api} villaId={villaId} />
  else if (screen === 'iletisim') page = <ContactScreen api={api} />
  else if (screen === 'gecmis') page = <HistoryScreen api={api} />
  else page = <HomeScreen api={api} />

  return (
    <Shell email={email} nav={<Nav screen={screen} isDirty={api.isDirty} />}>
      {page}
      {notice && (
        <Dock><div className={`notice is-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          <p>{notice.text}</p>
          {notice.undo && <button type="button" className="notice-act" disabled={busy} onClick={notice.undo}>Geri al</button>}
          {notice.login && <a className="notice-act" href="/admin" target="_blank" rel="noopener">Yeniden gir</a>}
          <button type="button" className="notice-close" onClick={() => setNotice(null)} aria-label="Bildirimi kapat">
            <IconClose width={18} height={18} />
          </button>
        </div></Dock>
      )}
    </Shell>
  )
}

const trial = /^(deneme\.|localhost$|127\.)/.test(window.location.hostname)

function Shell({ email, nav, children }: { email?: string | null; nav?: ReactNode; children: ReactNode }) {
  return (
    <div className="panel">
      <header className="side">
        <a href="#" className="brand">
          <img src="/brand/logo.png" alt="" width="40" height="40" />
          <span>BD Private Villa Club <small>Yönetim paneli</small></span>
        </a>
        {nav}
        <div className="side-foot">
          <a href="/" target="_blank" rel="noopener">Siteyi aç <IconArrow width={16} height={16} /></a>
          {email && (
            <p className="account">
              <span>{email}</span>
              <a href="/cdn-cgi/access/logout">Çıkış yap</a>
            </p>
          )}
        </div>
      </header>
      <div className="body">
        {trial && <p className="trial">Deneme sitesindesiniz. Buradaki değişiklikler gerçek siteyi etkilemez.</p>}
        <main className="page">{children}</main>
        {email && (
          <p className="account is-phone">
            <span>{email}</span>
            <a href="/cdn-cgi/access/logout">Çıkış yap</a>
          </p>
        )}
      </div>
      <div id="dock" />
    </div>
  )
}
