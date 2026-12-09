import { useState } from 'react'
import { Link } from '../../router'
import { useLang } from '../../i18n/LangContext'
import { useMember } from '../../member/MemberContext'
import type { RequestStatus } from '../../data/demoMember'
import { addDays, formatDate, formatRange } from '../../dates'
import { IconCalendar, IconGuests } from '../../components/Icons'

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useLang()
  return <span className={`status status-${status}`}>{t.member.status[status]}</span>
}

export function Requests() {
  const { t, lang } = useLang()
  const { requests, cancelRequest, rights } = useMember()
  const [confirming, setConfirming] = useState<string | null>(null)

  const sorted = [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))

  return (
    <div className="stack-lg">
      <header className="member-head member-head-row">
        <h1 className="h-page">{t.member.requests.title}</h1>
        {rights.remaining > 0 && (
          <Link to="/uye/talep" className="btn btn-gold btn-sm">
            <IconCalendar width={16} height={16} /> {t.member.newRequest}
          </Link>
        )}
      </header>

      {sorted.length === 0 ? (
        <p className="muted">{t.member.requests.empty}</p>
      ) : (
        <ul className="req-list">
          {sorted.map((r) => (
            <li key={r.id} className={`req req-${r.status}`}>
              <div className="req-main">
                <div className="req-top">
                  <span className="req-id">{r.id}</span>
                  <StatusBadge status={r.status} />
                </div>
                <h2 className="h-card">{t.common.villaName(r.villaId)}</h2>
                <p className="req-dates">
                  <IconCalendar width={16} height={16} />
                  {formatRange(r.checkIn, addDays(r.checkIn, r.nights), lang)} · {t.member.wizard.nights(r.nights)}
                </p>
                <p className="req-guests">
                  <IconGuests width={16} height={16} />
                  {r.adults} {t.member.wizard.adults}
                  {r.children > 0 && ` · ${r.children} ${t.member.wizard.children}`}
                </p>
                {r.note && <p className="req-note">“{r.note}”</p>}
                <p className="req-help">{t.member.statusHelp[r.status]}</p>
              </div>
              <div className="req-side">
                <small>
                  {t.member.requests.created}: {formatDate(r.createdAt, lang, { month: 'short' })}
                </small>
                {r.status === 'pending' &&
                  (confirming === r.id ? (
                    <div className="confirm-box" role="group" aria-label={t.member.requests.cancelConfirm}>
                      <p>{t.member.requests.cancelConfirm}</p>
                      <div className="confirm-actions">
                        <button
                          type="button"
                          className="btn btn-dark btn-sm"
                          onClick={() => {
                            cancelRequest(r.id)
                            setConfirming(null)
                          }}
                        >
                          {t.member.requests.yes}
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(null)}>
                          {t.member.requests.no}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(r.id)}>
                      {t.member.requests.cancel}
                    </button>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
