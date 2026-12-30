import { useRef } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { pictured, sharedMedia, slidesFor, viewSlide } from '../data/media'
import { useContent } from '../lib/liveContent'
import { MediaFrame } from '../components/MediaFrame'
import { PackageCard } from '../components/Blocks'
import { VillaRail } from '../components/VillaRail'
import { DestinationShow } from '../components/DestinationShow'
import { glideTo } from '../lib/glide'
import { useHeroDepth } from '../lib/useHeroDepth'
import { IconArrow, IconCalendarLine, IconChat, IconGlobeLine, IconPin, IconSparkleLine, IconTransferLine, IconWalletLine } from '../components/Icons'

/** One per membership benefit, in the order t.home.pillars has in the code. */
const PROMISE_ICONS = [IconCalendarLine, IconSparkleLine, IconWalletLine, IconChat, IconGlobeLine, IconTransferLine]

export function Home() {
  const { villas, destinations, packages, pictures } = useContent()
  const { t } = useLang()
  const heroRef = useRef<HTMLElement>(null)

  useHeroDepth(heroRef)

  return (
    <>
      <section className="hero hero-club hero-premium" ref={heroRef}>
        <MediaFrame item={pictured('home.hero', pictures, sharedMedia.heroVideo)} className="hero-media hero-media-video" quiet eager />
        <div className="hero-veil" />
        <div className="hero-center">
          <p className="hero-eyebrow">{t.home.heroEyebrow}</p>
          <h1 className="display hero-title">
            {t.home.heroLead.before}
            <em>{t.home.heroLead.accent}</em>
          </h1>
          <p className="hero-sub">{t.home.heroSub}</p>
          <div className="hero-actions">
            <Link to="/paketler" className="btn btn-pill btn-white">{t.common.viewPackages}</Link>
            <Link to="/villalar" className="btn btn-pill btn-outline-light">{t.home.heroVillas}</Link>
          </div>
        </div>
        <p className="hero-corner hero-corner-left" aria-hidden="true">{t.home.heroCoords}</p>
        <p className="hero-corner hero-corner-right" aria-hidden="true">{t.home.heroRange}</p>
        <a
          className="hero-down"
          href="#hikaye"
          aria-label={t.home.discover}
          onClick={(e) => {
            e.preventDefault()
            const target = document.getElementById('hikaye')
            if (!target) return
            const header = document.querySelector<HTMLElement>('.site-header .header-inner')
            const top = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 0)
            glideTo(top)
          }}
        >
          <span className="hero-down-label">{t.home.discover}</span>
          <span className="hero-down-line" aria-hidden="true" />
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
          <figure className="story-arch" data-reveal="image">
            <DestinationShow slides={slidesFor(destinations, villas, pictures)} className="story-arch-media" />
            <figcaption className="story-card">
              {t.home.storyFacts.map((f) => (
                <span key={f.label} className="story-fact">
                  <strong>{f.value}</strong>
                  <span>{f.label}</span>
                </span>
              ))}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="promise">
        <div className="container">
          <div className="promise-head" data-reveal>
            <p className="label">{t.home.promiseEyebrow}</p>
            <h2 className="display promise-title">{t.home.promiseTitle}</h2>
          </div>
          <div className="promise-grid">
            {t.home.pillars.map((p, i) => {
              const Icon = PROMISE_ICONS[(p.at ?? i) % PROMISE_ICONS.length]
              return (
                <div key={p.at ?? i} className="promise-item" data-reveal>
                  <Icon width={34} height={34} className="promise-icon" />
                  <h3 className="promise-item-title">{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="villas-home">
        <div className="container villas-home-head" data-reveal>
          <p className="label">{t.home.villasEyebrow}</p>
          <h2 className="display villas-home-title">{t.home.villasTitle}</h2>
          <p className="villas-home-text">{t.home.villasText}</p>
          <p className="label home-dest-label">{t.home.pickDestination}</p>
          <nav className="dest-tabs home-dest-tabs" aria-label={t.villas.destTitle}>
            {destinations.map((d) => {
              const n = villas.filter((v) => v.destinationId === d.id).length
              return (
                <Link
                  key={d.id}
                  to={`/villalar?bolge=${d.id}`}
                  className={`dest-tab${n ? '' : ' is-planned'}`}
                >
                  <span className="dest-tab-name">{t.destinations[d.id as keyof typeof t.destinations] ?? d.id}</span>
                  <span className="dest-tab-meta">
                    {n ? t.villas.villaCount(n) : t.villas.soon}
                    {n ? <IconArrow width={13} height={13} /> : null}
                  </span>
                </Link>
              )
            })}
          </nav>
        </div>
        <VillaRail villas={villas} />
      </section>

      <section className="home-packages">
        <div className="container">
          <div className="home-section-head" data-reveal>
            <p className="label">{t.home.packagesEyebrow}</p>
            <h2 className="display home-section-title">{t.home.packagesTitle}</h2>
            <Link to="/paketler" className="text-link">
              {t.home.compareAll} <IconArrow width={16} height={16} />
            </Link>
          </div>
          <div className="pkg-grid">
            {packages.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="home-steps">
        <div className="container">
          <div className="home-section-head on-dark" data-reveal>
            <p className="label on-dark">{t.home.howEyebrow}</p>
            <h2 className="display home-section-title">{t.home.howTitle}</h2>
            <Link to="/nasil-calisir" className="text-link-gold">
              {t.home.howMore} <IconArrow width={16} height={16} />
            </Link>
          </div>
          <ol className="home-steps-list">
            {t.how.steps.map((s, i) => (
              <li key={s.at ?? i} className="home-step" data-reveal>
                <span className="home-step-num">0{i + 1}</span>
                <h3 className="home-step-title">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="story story-reverse">
        <div className="container story-inner">
          <div className="story-copy" data-reveal>
            <p className="label">{t.home.visionEyebrow}</p>
            <h2 className="display story-title">{t.home.visionTitle}</h2>
            <p className="story-text">{t.home.visionText}</p>
            <ul className="dest-list">
              {destinations.map((d) => (
                <li key={d.id} className={d.active ? 'dest-now' : 'dest-later'}>
                  <IconPin width={18} height={18} />
                  <span className="dest-name">{t.destinations[d.id as keyof typeof t.destinations]}</span>
                  <span className={`badge ${d.active ? 'badge-gold' : 'badge-muted'}`}>
                    {/* Only one place can be the first. */}
                    {d.id === 'kalkan' && d.active ? t.home.visionNow : d.active ? t.villas.villaCount(villas.filter((v) => v.destinationId === d.id).length) : t.home.visionLater}
                  </span>
                </li>
              ))}
            </ul>
            <p className="fine-print">{t.home.visionNote}</p>
          </div>
          <div className="story-collage" data-reveal="image">
            <DestinationShow slides={[viewSlide(pictures)]} lazy className="collage-main" />
          </div>
        </div>
      </section>
    </>
  )
}
