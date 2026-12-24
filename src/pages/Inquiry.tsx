import { useState, type FormEvent, type ReactNode } from 'react'
import { useLang } from '../i18n/LangContext'
import { Link, useQuery } from '../router'
import { packages, type PackageId } from '../data/packages'
import { PageHero } from '../components/Blocks'
import { villaCover } from '../data/media'
import { IconCheck, IconInstagram, IconMail, IconPhone } from '../components/Icons'
import { ContactDetails } from '../components/ContactDetails'
import { contact } from '../data/contact'
import { features } from '../config'

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'consent', string>>

/**
 * Enquiry page. Until the form has a mailbox to deliver to (see config.ts),
 * the page offers phone and Instagram contact instead of the form.
 */
export function Inquiry() {
  const { t } = useLang()
  const query = useQuery()
  const preset = query.get('paket')
  const villa = query.get('villa')
  const initialPkg = packages.some((p) => p.id === preset) ? (preset as PackageId) : ''

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    pkg: initialPkg as PackageId | '',
    message: villa ? `Villa ${villa}` : '',
    consent: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Errors = {}
    if (!form.name.trim()) errs.name = t.inquiry.required
    if (!form.phone.trim()) errs.phone = t.inquiry.required
    if (!form.email.trim()) errs.email = t.inquiry.required
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = t.inquiry.invalidEmail
    if (!form.consent) errs.consent = t.inquiry.consentRequired
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0]
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    // Not wired yet: features.inquiryForm stays off until this sends the enquiry.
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
      <PageHero eyebrow={t.inquiry.eyebrow} title={t.inquiry.title} text={t.inquiry.intro} media={villaCover('101')} short />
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
                {contact.phones.map((p, i) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className={`btn btn-block ${i === 0 ? 'btn-gold' : 'btn-dark'}`}>
                    <IconPhone width={18} height={18} /> {t.inquiry.call(p.display)}
                  </a>
                ))}
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="btn btn-block btn-line">
                    <IconMail width={18} height={18} /> {t.inquiry.emailUs}
                  </a>
                )}
                {contact.instagram && (
                  <a href={`https://www.instagram.com/${contact.instagram}/`} target="_blank" rel="noopener noreferrer" className="btn btn-block btn-line">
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
                <input id="f-name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
              </Field>
              <div className="form-row">
                <Field id="phone" label={t.inquiry.phone} error={errors.phone}>
                  <input id="f-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} />
                </Field>
                <Field id="email" label={t.inquiry.email} error={errors.email}>
                  <input id="f-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'e-email' : undefined} />
                </Field>
              </div>
              <fieldset className="field">
                <legend className="field-label">{t.inquiry.pkg}</legend>
                <div className="choice-row">
                  {packages.map((p) => (
                    <label key={p.id} className={`choice pkg-accent-${p.id} ${form.pkg === p.id ? 'checked' : ''}`}>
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
                <textarea id="f-message" rows={3} value={form.message} onChange={(e) => set('message', e.target.value)} />
              </Field>
              <div className="field">
                <label className="check">
                  <input id="f-consent" type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'e-consent' : undefined} />
                  <span>
                    {t.inquiry.consent.before}
                    {/* New tab, so what is already typed in the form is kept. */}
                    <a href="#/kvkk" target="_blank" rel="noopener">{t.inquiry.consent.link}</a>
                    {t.inquiry.consent.after}
                  </span>
                </label>
                {errors.consent && <p className="field-error" id="e-consent">{errors.consent}</p>}
              </div>
              <button type="submit" className="btn btn-gold btn-block">{t.inquiry.submit}</button>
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
