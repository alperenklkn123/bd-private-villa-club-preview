import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { sharedMedia, villaCover } from '../data/media'
import { villas, destinations } from '../data/villas'
import { packages } from '../data/packages'
import { MediaFrame } from '../components/MediaFrame'
import { PackageCard, SectionHead, VillaCard } from '../components/Blocks'
import { IconArrow, IconCalendarLine, IconChevronDown, IconKeyLine, IconPin, IconSunLine } from '../components/Icons'

const PROMISE_ICONS = [IconCalendarLine, IconSunLine, IconKeyLine]

export function Home() {
  const { t } = useLang()

  return (
    <>
      <section className="hero hero-club">
        <MediaFrame item={sharedMedia.heroVideo} className="hero-media hero-media-video" quiet eager />
        <div className="hero-veil" />
        <div className="hero-center">
          <h1 className="display hero-title">{t.home.heroLine}</h1>
          <Link to="/paketler" className="btn btn-pill btn-white">{t.common.viewPackages}</Link>
        </div>
        <a className="hero-down" href="#hikaye" aria-label={t.home.discover}>
          <IconChevronDown width={18} height={18} />
        </a>
      </section>

      <section className="story" id="hikaye">
        <div className="container story-inner">
          <div className="story-copy" data-reveal>
            <h2 className="display story-title">
              {t.home.storyTitle.before}<em>{t.home.storyTitle.accent}</em>{t.home.storyTitle.after}
            </h2>
            <p className="story-text">{t.home.storyText}</p>
            <Link to="/nasil-calisir" className="btn btn-pill btn-ink">{t.home.storyCta}</Link>
          </div>
          <div className="story-collage" data-reveal>
            <MediaFrame item={villaCover('103')} label={t.common.villaName('103')} className="collage-main" />
            <MediaFrame item={villaCover('101')} label={t.common.villaName('101')} className="collage-small" />
          </div>
        </div>
      </section>

      <section className="promise">
        <div className="container">
          <div className="promise-head" data-reveal>
            <p className="label">{t.home.promiseEyebrow}</p>
            <h2 className="display promise-title">{t.home.promiseTitle}</h2>
          </div>
          <div className="promise-grid" data-reveal>
            {t.home.pillars.map((p, i) => {
              const Icon = PROMISE_ICONS[i % PROMISE_ICONS.length]
              return (
                <div key={p.title} className="promise-item">
                  <Icon width={34} height={34} className="promise-icon" />
                  <h3 className="promise-item-title">{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head-row">
            <SectionHead eyebrow={t.home.villasEyebrow} title={t.home.villasTitle} text={t.home.villasText} />
            <Link to="/villalar" className="text-link">
              {t.home.allVillas} <IconArrow width={16} height={16} />
            </Link>
          </div>
        </div>
        <div className="villa-rail" role="list" data-reveal>
          {villas.map((v, i) => (
            <div role="listitem" key={v.id} className="villa-rail-item">
              <VillaCard villa={v} index={i} />
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head-row">
            <SectionHead eyebrow={t.home.packagesEyebrow} title={t.home.packagesTitle} />
            <Link to="/paketler" className="text-link">
              {t.home.compareAll} <IconArrow width={16} height={16} />
            </Link>
          </div>
          <div className="pkg-grid" data-reveal>
            {packages.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="section-head-row">
            <SectionHead eyebrow={t.home.howEyebrow} title={t.home.howTitle} light />
            <Link to="/nasil-calisir" className="text-link-gold">
              {t.home.howMore} <IconArrow width={16} height={16} />
            </Link>
          </div>
          <ol className="steps steps-dark" data-reveal>
            {t.how.steps.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-num">{i + 1}</span>
                <h3 className="h-card">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container vision" data-reveal>
          <div className="vision-copy">
            <SectionHead eyebrow={t.home.visionEyebrow} title={t.home.visionTitle} text={t.home.visionText} />
            <ul className="dest-list">
              {destinations.map((d) => (
                <li key={d.id} className={d.active ? 'dest-now' : 'dest-later'}>
                  <IconPin width={18} height={18} />
                  <span className="dest-name">{t.destinations[d.id as keyof typeof t.destinations]}</span>
                  <span className={`badge ${d.active ? 'badge-gold' : 'badge-muted'}`}>
                    {d.active ? t.home.visionNow : t.home.visionLater}
                  </span>
                </li>
              ))}
            </ul>
            <p className="fine-print">{t.home.visionNote}</p>
          </div>
          <MediaFrame item={sharedMedia.kalkan[0]} label="Kalkan" tone={2} className="ratio-4x5 vision-media" />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner" data-reveal>
          <div>
            <h2 className="h-section on-dark-text">{t.home.ctaTitle}</h2>
            <p className="lead on-dark-muted">{t.home.ctaText}</p>
          </div>
          <Link to="/bilgi-talebi" className="btn btn-gold">{t.common.requestInfo}</Link>
        </div>
      </section>
    </>
  )
}
