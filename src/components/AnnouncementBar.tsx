import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { IconArrow } from './Icons'

/** Thin top strip shown above the header on the home page before scrolling. */
export function AnnouncementBar() {
  const { t } = useLang()
  return (
    <div className="announce">
      <Link to="/paketler" className="announce-link">
        <span>{t.announce.text}</span>
        <span className="announce-sep" aria-hidden="true">·</span>
        <span className="announce-cta">
          {t.announce.cta} <IconArrow width={14} height={14} />
        </span>
      </Link>
    </div>
  )
}
