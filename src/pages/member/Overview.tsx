import { Link } from '../../router'
import { useLang } from '../../i18n/LangContext'
import { useMember } from '../../member/MemberContext'
import { demoMember } from '../../data/demoMember'
import { getPackage } from '../../data/packages'
import { addDays, formatRange, todayISO } from '../../dates'
import { villaCover } from '../../data/media'
import { MediaFrame } from '../../components/MediaFrame'
import { IconArrow, IconCalendar, IconInfo } from '../../components/Icons'
import { StatusBadge } from './Requests'
import { LogoMark } from '../../components/Logo'

export function Overview() {
  const { t, lang } = useLang()
  const { rights, requests, resetDemo } = useMember()
  const pkg = getPackage(demoMember.packageId)
  const totalYears = demoMember.termEndYear - demoMember.termStartYear + 1
  const yearIndex = demoMember.usageYear - demoMember.termStartYear + 1
  const today = todayISO()

  const upcoming = requests
    .filter((r) => r.status === 'confirmed' && r.checkIn >= today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0]
  const recent = requests.slice(0, 3)

  const seg = (n: number) => `${(n / rights.perYear) * 100}%`

  return (
    <div className="stack-lg">
      <header className="member-head">
        <p className="eyebrow">{t.member.greeting}</p>
        <h1 className="h-page">{t.member.demoMemberName}</h1>
      </header>

      <div className="overview-grid">
        {/* Membership card */}
        <div className={`member-card pkg-${pkg.id}`}>
          <div className="member-card-top">
            <span className="member-card-brand">
              <LogoMark tone="light" className="member-card-mark" />
              PRIVATE VILLA CLUB
            </span>
            <span className="badge badge-demo">{t.common.demoBadge}</span>
          </div>
          <p className="member-card-tier">{pkg.name.toUpperCase()} MEMBER</p>
          <dl className="member-card-meta">
            <div><dt>{t.member.memberNo}</dt><dd>{demoMember.memberNo}</dd></div>
            <div><dt>{t.member.term}</dt><dd>{demoMember.termStartYear}–{demoMember.termEndYear}</dd></div>
            <div><dt>{t.member.usageYear}</dt><dd>{demoMember.usageYear} · {t.member.yearOf(yearIndex, totalYears)}</dd></div>
          </dl>
        </div>

        {/* Rights */}
        <section className="panel rights-panel" aria-labelledby="rights-h">
          <h2 id="rights-h" className="panel-title">{t.member.rightsTitle} · {demoMember.usageYear}</h2>
          <p className="rights-big">
            <span className="rights-big-label">{t.member.remaining}</span>
            <span className="rights-big-value">{t.member.remainingWeeks(rights.remaining)}</span>
          </p>
          <div className="rights-bar" role="img" aria-label={`${t.member.confirmedLbl}: ${rights.confirmed}, ${t.member.pendingLbl}: ${rights.pending}, ${t.member.remainingLbl}: ${rights.remaining}`}>
            <span className="rb-confirmed" style={{ width: seg(rights.confirmed) }} />
            <span className="rb-pending" style={{ width: seg(rights.pending) }} />
            <span className="rb-remaining" style={{ width: seg(rights.remaining) }} />
          </div>
          <dl className="rights-legend">
            <div><dt>{t.member.annual}</dt><dd>{t.common.weeks(rights.perYear)}</dd></div>
            <div><dt><i className="dot dot-confirmed" />{t.member.confirmedLbl}</dt><dd>{rights.confirmed}</dd></div>
            <div><dt><i className="dot dot-pending" />{t.member.pendingLbl}</dt><dd>{rights.pending}</dd></div>
            <div><dt><i className="dot dot-remaining" />{t.member.remainingLbl}</dt><dd>{rights.remaining}</dd></div>
          </dl>
          <p className="fine-print">
            <IconInfo width={14} height={14} /> {t.member.rightsNote}
          </p>
          {rights.remaining > 0 ? (
            <Link to="/uye/talep" className="btn btn-gold">
              <IconCalendar width={18} height={18} /> {t.member.newRequest}
            </Link>
          ) : (
            <p className="notice">{t.member.noRightsLeft}</p>
          )}
        </section>
      </div>

      {/* Years */}
      <section className="panel" aria-labelledby="years-h">
        <h2 id="years-h" className="panel-title">{t.member.timelineTitle}</h2>
        <ol className="year-line">
          {Array.from({ length: totalYears }, (_, i) => {
            const y = demoMember.termStartYear + i
            const state = y < demoMember.usageYear ? 'done' : y === demoMember.usageYear ? 'current' : 'upcoming'
            return (
              <li key={y} className={`year-${state}`}>
                <span className="year-dot" />
                <span className="year-num">{y}</span>
                <span className="year-state">
                  {state === 'done' ? t.member.yearDone : state === 'current' ? t.member.yearCurrent : t.member.yearUpcoming}
                </span>
              </li>
            )
          })}
        </ol>
      </section>

      <div className="overview-grid">
        <section className="panel" aria-labelledby="up-h">
          <h2 id="up-h" className="panel-title">{t.member.upcomingTitle}</h2>
          {upcoming ? (
            <div className="upcoming">
              <MediaFrame item={villaCover(upcoming.villaId)} label={t.common.villaName(upcoming.villaId)} tone={3} quiet className="ratio-16x9" />
              <div>
                <h3 className="h-card">{t.common.villaName(upcoming.villaId)}</h3>
                <p>{formatRange(upcoming.checkIn, addDays(upcoming.checkIn, upcoming.nights), lang)}</p>
                <StatusBadge status={upcoming.status} />
              </div>
            </div>
          ) : (
            <p className="muted">{t.member.noUpcoming}</p>
          )}
        </section>

        <section className="panel" aria-labelledby="rec-h">
          <div className="panel-head">
            <h2 id="rec-h" className="panel-title">{t.member.requests.title}</h2>
            <Link to="/uye/taleplerim" className="text-link" aria-label={t.member.requests.title}>
              <IconArrow width={16} height={16} />
            </Link>
          </div>
          <ul className="mini-list">
            {recent.map((r) => (
              <li key={r.id}>
                <span>
                  <strong>{t.common.villaName(r.villaId)}</strong>
                  <small>{formatRange(r.checkIn, addDays(r.checkIn, r.nights), lang)}</small>
                </span>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <button type="button" className="link-btn" onClick={resetDemo}>
        {t.member.resetDemo}
      </button>
    </div>
  )
}
