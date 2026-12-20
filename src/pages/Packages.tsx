import { useState, type ReactNode } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { packages, paymentPlans, type PackageId, type PaymentPlanId } from '../data/packages'
import { PackageCard, PageHero, SectionHead } from '../components/Blocks'
import { IconCheck, IconInfo } from '../components/Icons'
import { WeekPlanner } from '../components/WeekPlanner'
import { villaCover } from '../data/media'

export function Packages() {
  const { t } = useLang()
  const [plan, setPlan] = useState<PaymentPlanId>('upfront')
  const [mobilePkg, setMobilePkg] = useState<PackageId>('gold')

  type Row = { label: string; cell: (p: (typeof packages)[number]) => ReactNode }
  const rows: Row[] = [
    { label: t.packages.rows.perYear, cell: (p) => t.common.weeksNights(p.weeksPerYear) },
    { label: t.packages.rows.total, cell: (p) => t.common.weeks(p.weeksPerYear * p.termYears) },
    { label: t.packages.rows.term, cell: (p) => t.common.years(p.termYears) },
    { label: t.packages.rows.plans, cell: () => <IconCheck width={18} height={18} aria-label={t.packages.available} /> },
    { label: t.packages.rows.villas, cell: () => <IconCheck width={18} height={18} aria-label={t.packages.available} /> },
    { label: t.packages.rows.priority, cell: (p) => (p.id === 'premium' ? t.common.priority : <span className="tbd">{t.common.byAvailability}</span>) },
    { label: t.packages.rows.dues, cell: () => t.packages.duesSame },
    { label: t.packages.rows.future, cell: () => <span className="tbd">{t.common.tbd}</span> },
  ]

  return (
    <>
      <PageHero eyebrow={t.packages.eyebrow} title={t.packages.title} text={t.packages.intro} media={villaCover('103')} />

      <section className="section section-tight">
        <div className="container pkg-grid">
          {packages.map((p) => (
            <PackageCard key={p.id} pkg={p} detailed />
          ))}
        </div>
      </section>

      <WeekPlanner />

      <section className="section section-cream">
        <div className="container narrow">
          <SectionHead title={t.packages.plansTitle} text={t.packages.plansIntro} align="center" />
          <div className="segmented" role="tablist" aria-label={t.packages.plansTitle}>
            {paymentPlans.map((id) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={plan === id}
                className={plan === id ? 'active' : ''}
                onClick={() => setPlan(id)}
              >
                {t.packages.plans[id].label}
              </button>
            ))}
          </div>
          <div className="plan-panel" role="tabpanel">
            <p className="plan-text">{t.packages.plans[plan].text}</p>
            <div className="plan-figures">
              {packages.map((p) => (
                <div key={p.id} className={`plan-fig pkg-accent-${p.id}`}>
                  <span className="plan-fig-name">{p.name}</span>
                  <span className="plan-fig-amount">—</span>
                </div>
              ))}
            </div>
            <p className="plan-note">
              <IconInfo width={16} height={16} /> {t.packages.plansPriceNote}
            </p>
            <Link to="/bilgi-talebi" className="btn btn-dark">{t.common.priceCta}</Link>
          </div>
          <div className="dues-card">
            <h3 className="h-card">{t.packages.duesTitle}</h3>
            <p>{t.packages.duesText}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead title={t.packages.compareTitle} align="center" />

          {/* Desktop / tablet: full table */}
          <div className="compare-wrap desktop-table">
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">{t.packages.compareTitle}</span></th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className={`col-${p.id}`}>{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    {packages.map((p) => (
                      <td key={p.id} className={`col-${p.id}`}>{r.cell(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: one package at a time */}
          <div className="mobile-compare">
            <div className="segmented segmented-3" role="tablist" aria-label={t.packages.compareTitle}>
              {packages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={mobilePkg === p.id}
                  className={mobilePkg === p.id ? 'active' : ''}
                  onClick={() => setMobilePkg(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <dl className={`mobile-compare-list pkg-accent-${mobilePkg}`}>
              {rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.cell(packages.find((p) => p.id === mobilePkg)!)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="fine-print center legal">{t.packages.legal}</p>
        </div>
      </section>
    </>
  )
}
