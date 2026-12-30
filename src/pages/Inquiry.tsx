import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLang } from '../i18n/LangContext'
import { hrefTo, Link, useQuery } from '../router'
import { PageHero } from '../components/Blocks'
import { pictured, villaCover } from '../data/media'
import { IconCheck, IconInstagram, IconMail, IconPhone } from '../components/Icons'
import { ContactDetails } from '../components/ContactDetails'
import { instagramLink, phoneDisplay, phoneLink } from '../data/contact'
import { useContent } from '../lib/liveContent'
import { features } from '../config'

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'consent', string>>

/**
 * Enquiry page. The form is mailed to the club by worker/index.ts. While it is
 * switched off in config.ts, the page offers phone and Instagram contact instead.
 */
export function Inquiry() {
  const { contact, packages, pictures } = useContent()
  const { t, lang } = useLang()
  const query = useQuery()
  const preset = query.get('paket')
  const villa = query.get('villa')
  const initialPkg = packages.some((p) => p.id === preset) ? (preset as string) : ''

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    pkg: initialPkg,
    message: villa ? `Villa ${villa}` : '',
    consent: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  // Two quiet signs of a script: a field nobody sees, and an instant submit.
  const trap = useRef<HTMLInputElement>(null)
  const openedAt = useRef(0)
  useEffect(() => {
    openedAt.current = performance.now()
  }, [])

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setFailed(false)
    const errs: Errors = {}
    if (!form.name.trim()) errs.name = t.inquiry.required
    if (!form.phone.trim()) errs.phone = t.inquiry.required
    else if (form.phone.replace(/\D/g, '').length < 7) errs.phone = t.inquiry.invalidPhone
    if (!form.email.trim()) errs.email = t.inquiry.required
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = t.inquiry.invalidEmail
    if (!form.consent) errs.consent = t.inquiry.consentRequired
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0]
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    setSending(true)
    const ok = await fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, lang, trap: trap.current?.value ?? '', took: Math.round(performance.now() - openedAt.current) }),
    })
      // Without the worker, the address answers with the page itself: only its own "ok" counts.
      .then(async (res) => res.ok && (await res.json()).ok === true)
      .catch(() => false)
    setSending(false)
    if (!ok) {
      setFailed(true)
      return
    }
    setForm({ name: '', phone: '', email: '', pkg: '', message: '', consent: false })
    setDone(true)
    // Bring the confirmation into view (the page opens with a tall photo).
    requestAnimationFrame(() => {
      const layout = document.querySelector<HTMLElement>('.inquiry-layout')
      const header = document.querySelector<HTMLElement>('.site-header .header-inner')
      if (layout) window.scrollTo({ top: layout.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 0) - 16, behavior: 'smooth' })
    })
  }

  return (
    <>
      <PageHero eyebrow={t.inquiry.eyebrow} title={t.inquiry.title} text={features.inquiryForm ? t.inquiry.introForm : t.inquiry.intro} media={pictured('page.bilgi-talebi', pictures, villaCover('101'))} short />
      <section className="section section-tight">
        <div className="container inquiry-layout">
          {!features.inquiryForm ? (
            <div className="form-card reach-card">
              <h2 className="h-sub">{t.inquiry.reachTitle}</h2>
              <p>
                {initialPkg
                  ? t.inquiry.reachPkg(packages.find((p) => p.id === initialPkg)!.name)
                  : villa
                    ? t.inquiry.reachVilla(villa)
                    : t.inquiry.reachText}
              </p>
              <div className="reach-actions">
                <a href={phoneLink(contact.phone)} className="btn btn-block btn-gold">
                  <IconPhone width={18} height={18} /> {t.inquiry.call(phoneDisplay(contact.phone))}
                </a>
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="btn btn-block btn-line">
                    <IconMail width={18} height={18} /> {t.inquiry.emailUs}
                  </a>
                )}
                {contact.instagram && (
                  <a href={instagramLink(contact.instagram)} target="_blank" rel="noopener noreferrer" className="btn btn-block btn-line">
                    <IconInstagram width={18} height={18} /> {t.inquiry.instagram}
                  </a>
                )}
              </div>
              <p className="reach-privacy"><Link to="/kvkk">{t.footer.privacy}</Link></p>
            </div>
          ) : done ? (
            <div className="success-card" role="status">
              <span className="success-icon"><IconCheck width={28} height={28} /></span>
              <h2 className="h-sub">{t.inquiry.successTitle}</h2>
              <p>{t.inquiry.successText}</p>
              <button type="button" className="btn btn-dark" onClick={() => setDone(false)}>
                {t.inquiry.again}
              </button>
            </div>
          ) : (
            <form className="form-card" onSubmit={submit} noValidate>
              <Field id="name" label={t.inquiry.name} error={errors.name}>
                <input id="f-name" autoComplete="name" maxLength={100} value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
              </Field>
              <div className="form-row">
                <Field id="phone" label={t.inquiry.phone} error={errors.phone}>
                  <input id="f-phone" type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} />
                </Field>
                <Field id="email" label={t.inquiry.email} error={errors.email}>
                  <input id="f-email" type="email" autoComplete="email" maxLength={200} value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'e-email' : undefined} />
                </Field>
              </div>
              <fieldset className="field">
                <legend className="field-label">{t.inquiry.pkg}</legend>
                <div className="choice-row">
                  {packages.map((p) => (
                    <label key={p.id} className={`choice pkg-accent-${p.id} ${form.pkg === p.id ? 'checked' : ''}`} data-pkg={p.id}>
                      <input type="radio" name="pkg" value={p.id} checked={form.pkg === p.id} onChange={() => set('pkg', p.id)} />
                      <span>{p.name}</span>
                      <small>{t.common.perYear(p.weeksPerYear)}</small>
                    </label>
                  ))}
                  <label className={`choice ${form.pkg === '' ? 'checked' : ''}`}>
                    <input type="radio" name="pkg" value="" checked={form.pkg === ''} onChange={() => set('pkg', '')} />
                    <span>{t.inquiry.pkgAny}</span>
                  </label>
                </div>
              </fieldset>
              <Field id="message" label={t.inquiry.message}>
                <textarea id="f-message" rows={3} maxLength={3000} value={form.message} onChange={(e) => set('message', e.target.value)} />
              </Field>
              <div className="field">
                <label className="check">
                  <input id="f-consent" type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'e-consent' : undefined} />
                  <span>
                    {t.inquiry.consent.before}
                    {/* New tab, so what is already typed in the form is kept. */}
                    <a href={hrefTo('/kvkk')} target="_blank" rel="noopener">{t.inquiry.consent.link}</a>
                    {t.inquiry.consent.after}
                  </span>
                </label>
                {errors.consent && <p className="field-error" id="e-consent">{errors.consent}</p>}
              </div>
              <input ref={trap} className="form-trap" name="bd-extra" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button type="submit" className="btn btn-gold btn-block" disabled={sending}>
                {sending ? t.inquiry.sending : t.inquiry.submit}
              </button>
              <div role="alert">
                {failed && (
                  <p className="field-error form-failed">
                    {t.inquiry.failed} <a href={phoneLink(contact.phone)}>{phoneDisplay(contact.phone)}</a>
                  </p>
                )}
              </div>
            </form>
          )}

          <aside className="inquiry-aside">
            <h2 className="h-sub">{t.inquiry.contactTitle}</h2>
            <p>{t.inquiry.contactText}</p>
            <ContactDetails />
            <hr />
            <p className="aside-brand">{t.brand.name}</p>
            <p className="aside-slogan">{t.brand.slogan}</p>
          </aside>
        </div>
      </section>
    </>
  )
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={`f-${id}`}>{label}</label>
      {children}
      {error && <p className="field-error" id={`e-${id}`}>{error}</p>}
    </div>
  )
}
