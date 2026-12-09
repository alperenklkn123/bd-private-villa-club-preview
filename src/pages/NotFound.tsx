import { Link } from '../router'
import { useLang } from '../i18n/LangContext'

export function NotFound() {
  const { t } = useLang()
  return (
    <section className="section page-top">
      <div className="container narrow center">
        <p className="eyebrow">404</p>
        <h1 className="h-page">{t.common.notFound}</h1>
        <Link to="/" className="btn btn-dark">{t.nav.home}</Link>
      </div>
    </section>
  )
}
