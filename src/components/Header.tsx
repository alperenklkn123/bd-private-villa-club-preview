import { useEffect, useRef, useState } from 'react'
import { Link, usePath } from '../router'
import { useLang } from '../i18n/LangContext'
import { LANGS, type Lang } from '../i18n/lang'
import { useMember } from '../member/MemberContext'
import { features } from '../config'
import { Logo } from './Logo'
import { IconClose, IconMenu } from './Icons'
import { FlagDE, FlagGB, FlagRU, FlagTR } from './Flags'
import { hasImageHero } from '../lib/heroPages'
import { useContent } from '../lib/liveContent'
import { buttonUnder, toneUnder, type Tone } from '../lib/headerTone'

const PHONE = '(max-width: 899px)'

const CODE: Record<Lang, string> = { tr: 'TR', en: 'EN', de: 'DE', ru: 'RU' }

const FLAGS: Record<Lang, typeof FlagTR> = { tr: FlagTR, en: FlagGB, de: FlagDE, ru: FlagRU }

/** Header: the active flag as a coin; it opens a small list with all languages. */
function LangMenu() {
  const { t, lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const Active = FLAGS[lang]

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      className="lang-menu"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="lang-menu-toggle"
        aria-expanded={open}
        aria-controls="lang-menu-list"
        aria-label={`${t.nav.language}: ${LANGS.find((l) => l.lang === lang)?.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flag-coin"><Active className="flag" /></span>
        <span className="lang-menu-code">{CODE[lang]}</span>
        <span className="lang-menu-caret" aria-hidden="true" />
      </button>
      <ul id="lang-menu-list" className="lang-menu-list" hidden={!open}>
        {LANGS.map(({ lang: l, name }) => {
          const Flag = FLAGS[l]
          return (
            <li key={l}>
              <button
                type="button"
                lang={l}
                aria-pressed={lang === l}
                onClick={() => {
                  setLang(l)
                  setOpen(false)
                  toggle.current?.focus({ preventScroll: true })
                }}
              >
                <span className="flag-coin"><Flag className="flag" /></span>
                {name}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function LangSwitch({ className = '' }: { className?: string }) {
  const { t, lang, setLang } = useLang()
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t.nav.language}>
      {LANGS.map(({ lang: l, name }) => (
        <button
          key={l}
          type="button"
          aria-label={name}
          title={name}
          className={lang === l ? 'active' : ''}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
        >
          {CODE[l]}
        </button>
      ))}
    </div>
  )
}

export function Header() {
  const { t } = useLang()
  const { villas } = useContent()
  const { signedIn } = useMember()
  const path = usePath()
  // Menu is tied to the path it was opened on, so navigating closes it.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === path
  // Forget it once the path changes, or going Back to that page would reopen the menu.
  if (openAt !== null && !open) setOpenAt(null)
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => {
    const next = typeof v === 'function' ? v(open) : v
    setOpenAt(next ? path : null)
  }
  const [scrolled, setScrolled] = useState(false)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  const [tone, setTone] = useState<Tone>('light')
  const [overButton, setOverButton] = useState(false)

  const overHero = hasImageHero(path, villas) && !scrolled && !open
  // Phones: once scrolled, the header is see-through and takes its colours from what is under it.
  const glass = phone && !overHero && !open
  const look = overHero || (glass && tone === 'dark') ? 'is-transparent' : 'is-solid'

  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const onChange = () => setPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 40)
      const header = document.querySelector<HTMLElement>('.site-header')
      const height = header?.offsetHeight ?? 72
      setTone(toneUnder(height / 2))
      setOverButton(buttonUnder(height))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    // The header can hear about a new path before the page itself is swapped, and
    // would then keep the old page's colours: measure again once it is painted.
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [path])

  // Lock page scroll while the menu is open.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenAt(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const items = [
    { to: '/villalar', label: t.nav.villas },
    { to: '/paketler', label: t.nav.packages },
    { to: '/nasil-calisir', label: t.nav.how },
    { to: '/bilgi-talebi', label: t.nav.inquiry },
  ]
  const isActive = (to: string) => path === to || path.startsWith(`${to}/`)
  const memberTo = signedIn ? '/uye/panel' : '/uye'

  return (
    <header className={`site-header ${look} ${glass ? 'is-glass' : ''} ${glass && overButton ? 'over-button' : ''} ${open ? 'menu-open' : ''}`}>
      <div className="header-inner">
        <Logo />
        <nav className="main-nav" aria-label={t.nav.menu}>
          {items.map((i) => (
            <Link key={i.to} to={i.to} className={isActive(i.to) ? 'active' : ''}>
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <LangMenu />
          {features.memberPanel && (
            <Link to={memberTo} className="header-member desktop-only">
              {signedIn ? t.nav.memberPanel : t.nav.member}
            </Link>
          )}
          <Link to="/bilgi-talebi" className="btn btn-pill btn-sm header-cta desktop-only">
            {t.nav.inquiryShort}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.menu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IconClose width={24} height={24} /> : <IconMenu width={24} height={24} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-menu ${open ? 'open' : ''}`} hidden={!open}>
        <nav aria-label={t.nav.menu}>
          {/* Links close the menu themselves: the current page's own link changes no path. */}
          <Link to="/" className={path === '/' ? 'active' : ''} onClick={() => setOpen(false)}>{t.nav.home}</Link>
          {items.map((i) => (
            <Link key={i.to} to={i.to} className={isActive(i.to) ? 'active' : ''} onClick={() => setOpen(false)}>
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          {features.memberPanel ? (
            <Link to={memberTo} className="btn btn-pill btn-ink btn-block" onClick={() => setOpen(false)}>
              {signedIn ? t.nav.memberPanel : t.nav.member}
            </Link>
          ) : (
            <Link to="/bilgi-talebi" className="btn btn-pill btn-ink btn-block" onClick={() => setOpen(false)}>
              {t.nav.inquiryShort}
            </Link>
          )}
          <LangSwitch />
        </div>
      </div>
    </header>
  )
}
