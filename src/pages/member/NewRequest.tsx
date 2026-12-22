import { useMemo, useState } from 'react'
import { Link, useQuery } from '../../router'
import { useLang } from '../../i18n/LangContext'
import { useMember } from '../../member/MemberContext'
import { villas } from '../../data/villas'
import { villaCover } from '../../data/media'
import { blocksCalendar, demoMember, NIGHTS_PER_WEEK, type StayRequest } from '../../data/demoMember'
import { addDays, formatDate, isoOf, overlaps, todayISO } from '../../dates'
import { MediaFrame } from '../../components/MediaFrame'
import { IconBack, IconCheck, IconInfo } from '../../components/Icons'

const MAX_GUESTS = 20

export function NewRequest() {
  const { t, lang } = useLang()
  const { rights, requests, createRequest } = useMember()
  const query = useQuery()
  const presetVilla = villas.some((v) => v.id === query.get('villa')) ? query.get('villa') : null

  const [step, setStep] = useState(presetVilla ? 1 : 0)
  const [villaId, setVillaId] = useState<string | null>(presetVilla)
  const [checkIn, setCheckIn] = useState<string | null>(null)
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [note, setNote] = useState('')
  const [created, setCreated] = useState<StayRequest | null>(null)

  const blocked = useMemo(
    () =>
      requests
        .filter((r) => blocksCalendar(r.status))
        .map((r) => ({ start: r.checkIn, end: addDays(r.checkIn, r.nights) })),
    [requests],
  )

  const w = t.member.wizard
  const checkOut = checkIn ? addDays(checkIn, NIGHTS_PER_WEEK) : null
  const firstArrival = [todayISO(), isoOf(demoMember.usageYear, 0, 1)].sort()[1]
  const lastArrival = addDays(isoOf(demoMember.usageYear + 1, 0, 1), -NIGHTS_PER_WEEK)
  const dateError =
    !checkIn || !checkOut
      ? null
      : checkIn < firstArrival || checkIn > lastArrival
        ? w.outOfYear
        : blocked.some((b) => overlaps(checkIn, checkOut, b.start, b.end))
          ? w.overlap
          : null
  const canNext = [villaId !== null, checkIn !== null && !dateError, adults >= 1, true][step]

  if (created) {
    return (
      <div className="success-card" role="status">
        <span className="success-icon"><IconCheck width={28} height={28} /></span>
        <span className="badge badge-demo">{t.common.demoBadge}</span>
        <h1 className="h-sub">{w.successTitle}</h1>
        <p>{w.successText}</p>
        <p className="success-meta">
          <strong>{created.id}</strong> · {t.common.villaName(created.villaId)} · {formatDate(created.checkIn, lang)} ·{' '}
          <span className="status status-pending">{t.member.status.pending}</span>
        </p>
        <Link to="/uye/taleplerim" className="btn btn-dark">{w.viewRequests}</Link>
      </div>
    )
  }

  if (rights.remaining === 0) {
    return (
      <div className="stack-lg">
        <h1 className="h-page">{w.title}</h1>
        <p className="notice">{t.member.noRightsLeft}</p>
        <Link to="/uye/taleplerim" className="btn btn-dark">{t.member.requests.title}</Link>
      </div>
    )
  }

  const submit = () => {
    if (!villaId || !checkIn) return
    setCreated(createRequest({ villaId, checkIn, adults, children, note: note.trim() }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="stack-lg">
      <header className="member-head">
        <p className="eyebrow">{t.member.remaining}: {t.member.remainingWeeks(rights.remaining)}</p>
        <h1 className="h-page">{w.title}</h1>
      </header>

      <ol className="wizard-steps" aria-label={w.title}>
        {w.steps.map((s, i) => (
          <li key={s} className={i === step ? 'current' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
            <span className="ws-num">{i < step ? <IconCheck width={14} height={14} /> : i + 1}</span>
            <span className="ws-label">{s}</span>
          </li>
        ))}
      </ol>

      <div className="panel wizard-panel">
        {step === 0 && (
          <fieldset>
            <legend className="panel-title">{w.chooseVilla}</legend>
            <div className="villa-pick">
              {villas.map((v, i) => (
                <label key={v.id} className={`villa-opt ${villaId === v.id ? 'checked' : ''}`}>
                  <input type="radio" name="villa" value={v.id} checked={villaId === v.id} onChange={() => setVillaId(v.id)} />
                  <MediaFrame item={villaCover(v.id)} tone={i} quiet className="ratio-4x3" />
                  <span className="villa-opt-name">{t.common.villaName(v.id)}</span>
                  <small>{t.destinations.kalkan}</small>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="date-step">
            <div>
              <h2 className="panel-title">{w.chooseDate}</h2>
              <p className="muted">{w.dateHelp(NIGHTS_PER_WEEK, demoMember.usageYear)}</p>
              <div className="field">
                <label className="field-label" htmlFor="f-checkin">{w.checkIn}</label>
                <input
                  id="f-checkin"
                  type="date"
                  min={firstArrival}
                  max={lastArrival}
                  value={checkIn ?? ''}
                  onChange={(e) => setCheckIn(e.target.value || null)}
                  aria-invalid={dateError !== null}
                  aria-describedby={dateError ? 'f-checkin-error' : undefined}
                />
                {dateError && <p id="f-checkin-error" className="field-error">{dateError}</p>}
              </div>
            </div>
            <div className="date-summary">
              <p className="eyebrow">{w.selected}</p>
              {checkIn && checkOut && !dateError ? (
                <dl>
                  <div><dt>{w.checkIn}</dt><dd>{formatDate(checkIn, lang, { weekday: 'short' })}</dd></div>
                  <div><dt>{w.checkOut}</dt><dd>{formatDate(checkOut, lang, { weekday: 'short' })}</dd></div>
                  <div><dt>&nbsp;</dt><dd>{w.nights(NIGHTS_PER_WEEK)}</dd></div>
                </dl>
              ) : (
                <p className="muted">—</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="guests-step">
            <h2 className="panel-title">{w.guests}</h2>
            <Stepper label={w.adults} value={adults} min={1} max={MAX_GUESTS} onChange={setAdults} />
            <Stepper label={w.children} value={children} min={0} max={MAX_GUESTS} onChange={setChildren} />
            <p className="fine-print"><IconInfo width={14} height={14} /> {w.capacityNote}</p>
            <div className="field">
              <label className="field-label" htmlFor="f-note">{w.note}</label>
              <textarea id="f-note" rows={3} maxLength={400} placeholder={w.notePh} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>
        )}

        {step === 3 && villaId && checkIn && checkOut && (
          <div className="summary-step">
            <h2 className="panel-title">{w.summary}</h2>
            <div className="summary-grid">
              <MediaFrame item={villaCover(villaId)} label={t.common.villaName(villaId)} tone={2} className="ratio-4x3" />
              <dl className="summary-list">
                <div><dt>{w.steps[0]}</dt><dd>{t.common.villaName(villaId)} · {t.destinations.kalkan}</dd></div>
                <div><dt>{w.checkIn}</dt><dd>{formatDate(checkIn, lang, { weekday: 'long' })}</dd></div>
                <div><dt>{w.checkOut}</dt><dd>{formatDate(checkOut, lang, { weekday: 'long' })} · {w.nights(NIGHTS_PER_WEEK)}</dd></div>
                <div><dt>{w.guests}</dt><dd>{adults} {w.adults}{children > 0 ? ` · ${children} ${w.children}` : ''}</dd></div>
                {note.trim() && <div><dt>{w.note}</dt><dd>{note.trim()}</dd></div>}
              </dl>
            </div>
            <p className="notice"><IconInfo width={16} height={16} /> {w.rightsUse}</p>
          </div>
        )}

        <div className="wizard-actions">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
              <IconBack width={16} height={16} /> {t.common.back}
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button type="button" className="btn btn-dark" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
              {t.common.next}
            </button>
          ) : (
            <button type="button" className="btn btn-gold" onClick={submit}>
              {w.submit}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span className="stepper-label">{label}</span>
      <div className="stepper-ctrl">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`${label} −`}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`${label} +`}>+</button>
      </div>
    </div>
  )
}
