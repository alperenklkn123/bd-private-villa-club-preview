import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { Logo } from './Logo'
import { LangSwitch } from './Header'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="site-footer club-footer">
      <div className="container">
        <div className="club-footer-top">
          <h2 className="display club-footer-title">{t.footer.title}</h2>
          <Link to="/bilgi-talebi" className="btn btn-pill btn-ink">{t.common.requestInfo}</Link>
        </div>
        <div className="club-footer-grid">
          <nav aria-label={t.footer.colClub}>
            <h3 className="club-footer-h">{t.footer.colClub}</h3>
            <Link to="/villalar">{t.nav.villas}</Link>
            <Link to="/paketler">{t.nav.packages}</Link>
            <Link to="/nasil-calisir">{t.nav.how}</Link>
          </nav>
          <nav aria-label={t.footer.colMember}>
            <h3 className="club-footer-h">{t.footer.colMember}</h3>
            <Link to="/uye">{t.nav.member}</Link>
            <Link to="/bilgi-talebi">{t.nav.inquiry}</Link>
          </nav>
          <div>
            <h3 className="club-footer-h">{t.footer.colHelp}</h3>
            <p>{t.footer.contactPending}</p>
          </div>
          <div>
            <h3 className="club-footer-h">{t.footer.colLang}</h3>
            <LangSwitch />
          </div>
        </div>
        <div className="club-footer-bottom">
          <Logo />
          <p>© {YEAR} {t.footer.rights}</p>
          <p className="footer-demo">
            <span className="badge badge-demo">{t.common.demoBadge}</span> {t.footer.demo}
          </p>
        </div>
      </div>
    </footer>
  )
}
