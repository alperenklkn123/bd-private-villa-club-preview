import { Link } from '../router'
import { useLang } from '../i18n/LangContext'

/** Temporary text wordmark until the client supplies a logo. */
export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useLang()
  return (
    <Link to="/" className="logo" aria-label={`${t.brand.name} — ${t.nav.home}`} title={t.brand.tempLogo}>
      <span className="logo-mark" aria-hidden="true">BD</span>
      {!compact && (
        <span className="logo-text">
          <span className="logo-name">PRIVATE VILLA CLUB</span>
          <span className="logo-sub">{t.brand.sub}</span>
        </span>
      )}
    </Link>
  )
}
