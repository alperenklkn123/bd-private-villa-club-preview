import { useRef, type ReactNode } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { coverOf, type MediaItem } from '../data/media'
import { useHeroDepth } from '../lib/useHeroDepth'
import type { Villa } from '../data/villas'
import { lookOf, type MembershipPackage } from '../data/packages'
import { MediaFrame } from './MediaFrame'
import { IconArrow, IconBath, IconBed, IconCheck, IconGuests } from './Icons'

export function SectionHead({
  eyebrow,
  title,
  text,
  align = 'left',
  light,
}: {
  eyebrow?: string
  title: string
  text?: string
  align?: 'left' | 'center'
  light?: boolean
}) {
  return (
    <div className={`section-head align-${align} ${light ? 'on-dark' : ''}`} data-reveal>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="h-section">{title}</h2>
      {text && <p className="lead">{text}</p>}
    </div>
  )
}

export function PageHero({
  eyebrow,
  title,
  text,
  media,
  short,
  children,
}: {
  eyebrow: string
  title: string
  text?: string
  /** Full-bleed photo behind the title; without it the quiet cream hero is used. */
  media?: MediaItem
  /** Lower photo hero, for pages where the content (e.g. a form) should show sooner. */
  short?: boolean
  children?: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  useHeroDepth(ref)
  if (!media) {
    return (
      <section className="page-hero">
        <div className="container" data-reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="h-page">{title}</h1>
          {text && <p className="lead">{text}</p>}
          {children}
        </div>
      </section>
    )
  }
  return (
    <section className={`page-hero page-hero-media ${short ? 'page-hero-short' : ''}`} ref={ref}>
      <MediaFrame item={media} className="hero-media page-hero-photo" quiet eager />
      <div className="page-hero-veil" />
      <div className="container page-hero-copy">
        <p className="label on-dark">{eyebrow}</p>
        <h1 className="display page-hero-title">{title}</h1>
        {text && <p className="page-hero-text">{text}</p>}
        {children}
      </div>
    </section>
  )
}

export function Spec({ icon, label, value }: { icon: ReactNode; label: string; value: number | string | null }) {
  const { t } = useLang()
  return (
    <div className="spec">
      {icon}
      <span className="spec-value">{value ?? '—'}</span>
      <span className="spec-label">
        {label}
        {value === null && <em className="spec-pending">{t.common.pending}</em>}
      </span>
    </div>
  )
}

export function VillaCard({ villa, index = 0, variant }: { villa: Villa; index?: number; variant?: 'overlay' }) {
  const { t } = useLang()
  const name = t.common.villaName(villa.id)
  if (variant === 'overlay') {
    // Only show spec icons once real values exist; never placeholders on the photo.
    const hasSpecs = villa.bedrooms != null || villa.bathrooms != null || villa.capacity != null
    return (
      <Link to={`/villalar/${villa.id}`} className="villa-card villa-card-overlay">
        <MediaFrame item={coverOf(villa)} label={name} tone={index} quiet className="villa-card-media" />
        <div className="villa-card-overlay-body">
          <h3 className="villa-card-name">{name}</h3>
          <p className="villa-card-place">{t.destinations[villa.destinationId as keyof typeof t.destinations] ?? t.destinations.kalkan}</p>
          <div className="villa-card-foot">
            {hasSpecs ? (
              <ul className="villa-card-specs">
                {villa.bedrooms != null && <li><IconBed width={15} height={15} /> {villa.bedrooms}</li>}
                {villa.bathrooms != null && <li><IconBath width={15} height={15} /> {villa.bathrooms}</li>}
                {villa.capacity != null && <li><IconGuests width={15} height={15} /> {villa.capacity}</li>}
              </ul>
            ) : <span />}
            <span className="villa-card-more">{t.common.learnMore}</span>
          </div>
        </div>
      </Link>
    )
  }
  return (
    <Link to={`/villalar/${villa.id}`} className="villa-card" data-reveal>
      <MediaFrame item={coverOf(villa)} label={name} tone={index} className="ratio-4x5" />
      <div className="villa-card-body">
        <p className="eyebrow eyebrow-sm">{t.destinations[villa.destinationId as keyof typeof t.destinations] ?? t.destinations.kalkan}</p>
        <h3 className="h-card">{name}</h3>
        {(villa.bedrooms != null || villa.bathrooms != null || villa.capacity != null) && (
          <ul className="villa-card-specs">
            {villa.bedrooms != null && <li><IconBed width={16} height={16} /> {villa.bedrooms}</li>}
            {villa.bathrooms != null && <li><IconBath width={16} height={16} /> {villa.bathrooms}</li>}
            {villa.capacity != null && <li><IconGuests width={16} height={16} /> {villa.capacity}</li>}
          </ul>
        )}
        <span className="villa-card-more">
          {t.common.learnMore} <IconArrow width={16} height={16} />
        </span>
      </div>
    </Link>
  )
}

export function PackageCard({ pkg, detailed }: { pkg: MembershipPackage; detailed?: boolean }) {
  const { t } = useLang()
  return (
    <article className={`pkg-card pkg-${lookOf(pkg.id)}`} data-pkg={pkg.id} data-reveal>
      <div className="pkg-top">
        <p className="pkg-tier">{pkg.name}</p>
        <p className="pkg-weeks">
          <span className="pkg-num">{pkg.weeksPerYear}</span>
          <span className="pkg-unit">{t.common.weeksPerYearUnit(pkg.weeksPerYear)}</span>
        </p>
        {t.packages.tagline[pkg.id] && <p className="pkg-tagline">{t.packages.tagline[pkg.id]}</p>}
      </div>
      <ul className="pkg-list">
        <li><IconCheck width={16} height={16} /> {t.packages.nightsLabel}: {t.common.nights(pkg.weeksPerYear * 7)}</li>
        <li><IconCheck width={16} height={16} /> {t.packages.termLabel}: {t.common.years(pkg.termYears)}</li>
        <li><IconCheck width={16} height={16} /> {t.packages.totalLabel}: {t.common.weeks(pkg.weeksPerYear * pkg.termYears)}</li>
        {detailed && (
          <li><IconCheck width={16} height={16} /> {t.packages.planLabel}: {t.packages.rows.plans}</li>
        )}
      </ul>
      <p className="pkg-price">{t.common.priceCta}</p>
      <Link to={`/bilgi-talebi?paket=${pkg.id}`} className={`btn btn-block ${lookOf(pkg.id) === 'silver' ? 'btn-dark' : 'btn-gold'}`}>
        {t.packages.choose(pkg.name)}
      </Link>
    </article>
  )
}
