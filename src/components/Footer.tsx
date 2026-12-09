import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { Logo } from './Logo'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="footer-slogan">{t.brand.slogan}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/villalar">{t.nav.villas}</Link>
          <Link to="/paketler">{t.nav.packages}</Link>
          <Link to="/nasil-calisir">{t.nav.how}</Link>
          <Link to="/bilgi-talebi">{t.nav.inquiry}</Link>
          <Link to="/uye">{t.nav.member}</Link>
        </nav>
        <div className="footer-contact">
          <h2 className="footer-h">{t.inquiry.contactTitle}</h2>
          <p>{t.footer.contactPending}</p>
          <Link to="/bilgi-talebi" className="text-link-gold">{t.common.requestInfo} →</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {YEAR} {t.footer.rights}</p>
        <p className="footer-demo">
          <span className="badge badge-demo">{t.common.demoBadge}</span> {t.footer.demo}
        </p>
      </div>
    </footer>
  )
}
