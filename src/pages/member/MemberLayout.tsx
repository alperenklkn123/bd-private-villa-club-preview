import type { ReactNode } from 'react'
import { Link, navigate, usePath } from '../../router'
import { useLang } from '../../i18n/LangContext'
import { useMember } from '../../member/MemberContext'
import { IconInfo } from '../../components/Icons'

export function MemberLayout({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const { signOut } = useMember()
  const path = usePath()

  const items = [
    { to: '/uye/panel', label: t.member.nav.overview },
    { to: '/uye/talep', label: t.member.nav.request },
    { to: '/uye/taleplerim', label: t.member.nav.requests },
  ]

  const out = () => {
    signOut()
    navigate('/uye')
  }

  return (
    <div className="member-shell">
      <div className="demo-banner" role="note">
        <IconInfo width={16} height={16} />
        <span>{t.member.banner}</span>
      </div>
      <div className="container member-grid">
        <nav className="member-nav" aria-label={t.nav.memberPanel}>
          {items.map((i) => (
            <Link key={i.to} to={i.to} className={path === i.to ? 'active' : ''} aria-current={path === i.to ? 'page' : undefined}>
              {i.label}
            </Link>
          ))}
          <button type="button" className="member-signout" onClick={out}>
            {t.member.nav.signOut}
          </button>
        </nav>
        <div className="member-main">{children}</div>
      </div>
    </div>
  )
}
