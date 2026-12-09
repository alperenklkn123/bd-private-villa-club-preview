import { useLang } from '../../i18n/LangContext'
import { useMember } from '../../member/MemberContext'
import { navigate } from '../../router'
import { IconCheck, IconLock } from '../../components/Icons'

export function MemberLogin() {
  const { t } = useLang()
  const { signIn } = useMember()

  const enter = () => {
    signIn()
    navigate('/uye/panel')
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <span className="badge badge-demo">{t.common.demoBadge}</span>
        <p className="eyebrow on-dark">{t.member.loginEyebrow}</p>
        <h1 className="h-page on-dark-text">{t.member.loginTitle}</h1>
        <p className="on-dark-muted">{t.member.loginText}</p>
        <ul className="login-list">
          {t.member.loginBullets.map((b) => (
            <li key={b}><IconCheck width={16} height={16} /> {b}</li>
          ))}
        </ul>
        <button type="button" className="btn btn-gold btn-block" onClick={enter}>
          {t.member.loginBtn}
        </button>
        <p className="login-note">
          <IconLock width={14} height={14} /> {t.member.loginNote}
        </p>
      </div>
    </section>
  )
}
