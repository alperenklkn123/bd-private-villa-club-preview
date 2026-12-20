import { useEffect, useState } from 'react'
import { Link, usePath } from '../router'
import { useLang, type Lang } from '../i18n/LangContext'
import { useMember } from '../member/MemberContext'
import { features } from '../config'
import { Logo } from './Logo'
import { IconClose, IconMenu } from './Icons'
import { FlagGB, FlagTR } from './Flags'
import { hasImageHero } from '../lib/heroPages'
import { toneUnder, type Tone } from '../lib/headerTone'

const PHONE = '(max-width: 899px)'

const FLAGS: { lang: Lang; name: string; Flag: typeof FlagTR }[] = [
  { lang: 'tr', name: 'Türkçe', Flag: FlagTR },
  { lang: 'en', name: 'English', Flag: FlagGB },
]

/** Phones and tablets: a glass capsule with two flag coins; a gold ring slides to the active one. */
function FlagSwitch() {
  const { t, lang, setLang } = useLang()
  return (
    <div className="flag-switch" role="group" aria-label={t.nav.language} data-lang={lang}>
      <span className="flag-thumb" aria-hidden="true" />
      {FLAGS.map(({ lang: l, name, Flag }) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={lang === l ? 'active' : ''}
          aria-pressed={lang === l}
          aria-label={name}
          title={name}
          onClick={() => setLang(l)}
        >
          <span className="flag-coin">
            <Flag className="flag" />
          </span>
        </button>
      ))}
    </div>
  )
}

export function LangSwitch({ className = '' }: { className?: string }) {
  const { t, lang, setLang } = useLang()
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t.nav.language}>
      {(['tr', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          className={lang === l ? 'active' : ''}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function Header() {
  const { t } = useLang()
  const { signedIn } = useMember()
  const path = usePath()
  // Menu is tied to the path it was opened on, so navigating closes it.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === path
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => {
    const next = typeof v === 'function' ? v(open) : v
    setOpenAt(next ? path : null)
  }
  const [scrolled, setScrolled] = useState(false)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  const [tone, setTone] = useState<Tone>('light')

  const overHero = hasImageHero(path) && !scrolled && !open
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
      setTone(toneUnder((header?.offsetHeight ?? 72) / 2))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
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
    <header className={`site-header ${look} ${glass ? 'is-glass' : ''} ${open ? 'menu-open' : ''}`}>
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
          <LangSwitch className="desktop-only" />
          {features.memberPanel && (
            <Link to={memberTo} className="header-member desktop-only">
              {signedIn ? t.nav.memberPanel : t.nav.member}
            </Link>
          )}
          <Link to="/bilgi-talebi" className="btn btn-pill btn-sm header-cta desktop-only">
            {t.nav.inquiryShort}
          </Link>
          <FlagSwitch />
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
          <Link to="/" className={path === '/' ? 'active' : ''}>{t.nav.home}</Link>
          {items.map((i) => (
            <Link key={i.to} to={i.to} className={isActive(i.to) ? 'active' : ''}>
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          {features.memberPanel ? (
            <Link to={memberTo} className="btn btn-pill btn-ink btn-block">
              {signedIn ? t.nav.memberPanel : t.nav.member}
            </Link>
          ) : (
            <Link to="/bilgi-talebi" className="btn btn-pill btn-ink btn-block">
              {t.nav.inquiryShort}
            </Link>
          )}
          <LangSwitch />
        </div>
      </div>
    </header>
  )
}
