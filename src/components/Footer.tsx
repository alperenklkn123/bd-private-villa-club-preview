import { Link, usePath } from '../router'
import { useLang } from '../i18n/LangContext'
import { LogoFull } from './Logo'
import { LangSwitch } from './Header'
import { ContactDetails } from './ContactDetails'
import { contact } from '../data/contact'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLang()
  // The inquiry page already is the form; don't point back to it.
  const onInquiry = usePath() === '/bilgi-talebi'
  return (
    <footer className="site-footer club-footer">
      <div className="container">
        <div className="club-footer-top" data-reveal>
          <h2 className="display club-footer-title">{t.footer.title}</h2>
          {!onInquiry && <Link to="/bilgi-talebi" className="btn btn-pill btn-ink">{t.common.requestInfo}</Link>}
        </div>
        <div className="club-footer-grid" data-reveal>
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
          <div className="club-footer-contact">
            <h3 className="club-footer-h">{t.footer.colHelp}</h3>
            <ContactDetails />
          </div>
          <div>
            <h3 className="club-footer-h">{t.footer.colLang}</h3>
            <LangSwitch />
          </div>
        </div>
        <div className="club-footer-brand" data-reveal>
          <LogoFull />
          <p className="club-footer-slogan">{t.brand.slogan}</p>
        </div>
        <div className="club-footer-bottom">
          <p>© {YEAR} {t.footer.rights} · {contact.company}</p>
          <p className="footer-demo">
            <span className="badge badge-demo">{t.common.demoBadge}</span> {t.footer.demo}
          </p>
        </div>
      </div>
    </footer>
  )
}
