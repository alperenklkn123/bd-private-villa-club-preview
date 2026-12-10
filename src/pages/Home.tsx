import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { sharedMedia } from '../data/media'
import { villas, destinations } from '../data/villas'
import { packages } from '../data/packages'
import { MediaFrame } from '../components/MediaFrame'
import { PackageCard, SectionHead, VillaCard } from '../components/Blocks'
import { IconArrow, IconPin } from '../components/Icons'

export function Home() {
  const { t } = useLang()
  const [l1, l2] = t.home.heroTitle.split('\n')

  return (
    <>
      <section className="hero">
        <MediaFrame item={sharedMedia.heroVideo} className="hero-media hero-media-video" quiet eager />
        <div className="hero-shade" />
        <div className="container hero-content">
          <p className="eyebrow on-dark">{t.home.heroEyebrow}</p>
          <h1 className="h-hero">
            <span>{l1}</span>
            <span className="gold-text">{l2}</span>
          </h1>
          <p className="hero-text">{t.home.heroText}</p>
          <div className="hero-actions">
            <Link to="/paketler" className="btn btn-gold">{t.common.viewPackages}</Link>
            <Link to="/bilgi-talebi" className="btn btn-outline-light">{t.common.requestInfo}</Link>
          </div>
        </div>
        <div className="hero-signature" aria-hidden="true">
          <span>BD</span>
          <i />
          <small>PRIVATE VILLA CLUB</small>
        </div>
        <a className="hero-scroll" href="#club">
          <span>{t.home.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      <section className="section" id="club">
        <div className="container">
          <SectionHead eyebrow={t.home.introEyebrow} title={t.home.introTitle} align="center" />
          <div className="pillars" data-reveal>
            {t.home.pillars.map((p, i) => (
              <div key={p.title} className="pillar">
                <span className="pillar-num">0{i + 1}</span>
                <h3 className="h-card">{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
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
