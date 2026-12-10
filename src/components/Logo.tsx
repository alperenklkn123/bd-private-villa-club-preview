import { Link } from '../router'
import { useLang } from '../i18n/LangContext'

const brandFile = (name: string) => `${import.meta.env.BASE_URL}brand/${name}`

/** The client's logo files (cut from the supplied artwork by scripts/logo.swift). */
const brandLogo = {
  mark: brandFile('logo-mark.png'),
  markInk: brandFile('logo-mark-ink.png'),
  full: brandFile('logo.png'),
  fullInk: brandFile('logo-ink.png'),
}

/** BD mark with the diamond. `tone` picks the gold for dark or light backgrounds; `auto` follows the header. */
export function LogoMark({ tone = 'auto', className = '' }: { tone?: 'light' | 'ink' | 'auto'; className?: string }) {
  if (tone === 'auto') {
    return (
      <span className={`logo-mark ${className}`} aria-hidden="true">
        <img className="logo-mark-light" src={brandLogo.mark} alt="" width={117} height={114} decoding="async" />
        <img className="logo-mark-ink" src={brandLogo.markInk} alt="" width={117} height={114} decoding="async" />
      </span>
    )
  }
  return (
    <span className={`logo-mark ${className}`} aria-hidden="true">
      <img src={tone === 'ink' ? brandLogo.markInk : brandLogo.mark} alt="" width={117} height={114} decoding="async" />
    </span>
  )
}

/** Header wordmark: the BD mark beside the club name. */
export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useLang()
  return (
    <Link to="/" className="logo" aria-label={`${t.brand.name} — ${t.nav.home}`}>
      <LogoMark />
      {!compact && (
        <span className="logo-text">
          <span className="logo-name">PRIVATE VILLA CLUB</span>
          <span className="logo-sub">{t.brand.sub}</span>
        </span>
      )}
    </Link>
  )
}

/** The full stacked logo (mark, name and ornament) for the footer. */
export function LogoFull({ className = '' }: { className?: string }) {
  const { t } = useLang()
  return (
    <Link to="/" className={`logo-full ${className}`} aria-label={`${t.brand.name} — ${t.nav.home}`}>
      <img src={brandLogo.fullInk} alt={t.brand.name} width={324} height={321} loading="lazy" decoding="async" />
    </Link>
  )
}
