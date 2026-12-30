import { useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { features } from '../config'
import { useContent } from '../lib/liveContent'
import { PageHero, SectionHead } from '../components/Blocks'
import { IconCalendar, IconInfo, IconPin } from '../components/Icons'
import { pictured, villaCover } from '../data/media'

export function HowItWorks() {
  const { t } = useLang()
  const { packages, pictures } = useContent()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <PageHero eyebrow={t.how.eyebrow} title={t.how.title} text={t.how.intro} media={pictured('page.nasil-calisir', pictures, villaCover('102'))} />

      <section className="section section-tight about-club">
        <div className="container about-club-inner">
          <div>
            <h2 className="h-section">{t.how.aboutTitle}</h2>
            <p className="about-club-first">
              <IconPin width={16} height={16} /> {t.how.firstDestination}: {t.destinations.kalkan}
            </p>
          </div>
          <div className="about-club-text">
            {t.how.about.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <SectionHead title={t.how.stepsTitle} />
          <ol className="steps steps-timeline">
            {t.how.steps.map((s, i) => (
              <li key={s.at ?? i} className="step">
                <span className="step-num">{i + 1}</span>
                <div>
                  <h2 className="h-card">{s.title}</h2>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container two-col">
          <div>
            <SectionHead title={t.how.rightsTitle} text={t.how.rightsText} />
            <div className="rights-years">
              {packages.map((p) => (
                <div key={p.id} className={`rights-row pkg-accent-${p.id}`} data-pkg={p.id}>
                  <span className="rights-name">{p.name}</span>
                  <span className="rights-dots" aria-label={t.common.weeks(p.weeksPerYear * p.termYears)}>
                    {Array.from({ length: p.termYears }, (_, y) => (
                      <span key={y} className="rights-year">
                        {Array.from({ length: p.weeksPerYear }, (_, w) => (
                          <i key={w} />
                        ))}
                      </span>
                    ))}
                  </span>
                  <span className="rights-total">{t.common.perYear(p.weeksPerYear)}</span>
                </div>
              ))}
            </div>
            <p className="notice notice-quiet">
              <IconInfo width={16} height={16} /> {t.how.rightsOpen}
            </p>
          </div>
          <div>
            <SectionHead title={t.how.reserveTitle} text={t.how.reserveText} />
            <div className="reserve-flow">
              {t.member.wizard.steps.map((s, i) => (
                <span key={s} className="reserve-chip">
                  <b>{i + 1}</b> {s}
                </span>
              ))}
            </div>
            {features.memberPanel && (
              <Link to="/uye" className="btn btn-dark">
                <IconCalendar width={18} height={18} /> {t.member.loginBtn}
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <SectionHead title={t.how.faqTitle} align="center" />
          <div className="faq">
            {t.how.faq.map((f, i) => {
              const open = openFaq === i
              return (
                <div key={f.at ?? i} className={`faq-item ${open ? 'open' : ''}`}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`faq-${i}`}
                      onClick={() => setOpenFaq(open ? null : i)}
                    >
                      {f.q}
                      <span className="faq-sign" aria-hidden="true">{open ? '−' : '+'}</span>
                    </button>
                  </h3>
                  <div id={`faq-${i}`} className="faq-a" hidden={!open}>
                    {Array.isArray(f.a) ? (
                      <ul className="faq-list">
                        {f.a.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    ) : (
                      <p>{f.a}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
