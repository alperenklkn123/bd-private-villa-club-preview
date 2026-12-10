import { useEffect, useRef } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { sharedMedia, villaCover } from '../data/media'
import { villas, destinations } from '../data/villas'
import { packages } from '../data/packages'
import { MediaFrame } from '../components/MediaFrame'
import { PackageCard } from '../components/Blocks'
import { VillaRail } from '../components/VillaRail'
import { glideTo } from '../lib/glide'
import { IconArrow, IconCalendarLine, IconChevronDown, IconKeyLine, IconPin, IconSunLine } from '../components/Icons'

const PROMISE_ICONS = [IconCalendarLine, IconSunLine, IconKeyLine]

export function Home() {
  const { t } = useLang()
  const heroRef = useRef<HTMLElement>(null)

  // Hero depth on scroll: copy drifts down and fades, video zooms in slightly.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const progress = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight))
      hero.style.setProperty('--hero-p', progress.toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <section className="hero hero-club" ref={heroRef}>
        <MediaFrame item={sharedMedia.heroVideo} className="hero-media hero-media-video" quiet eager />
        <div className="hero-veil" />
        <div className="hero-center">
          <h1 className="display hero-title">{t.home.heroLine}</h1>
          <Link to="/paketler" className="btn btn-pill btn-white">{t.common.viewPackages}</Link>
        </div>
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
          <div className="story-collage" data-reveal="image">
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
          <div className="promise-grid">
            {t.home.pillars.map((p, i) => {
              const Icon = PROMISE_ICONS[i % PROMISE_ICONS.length]
              return (
                <div key={p.title} className="promise-item" data-reveal>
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
          <Link to="/villalar" className="text-link">
            {t.home.allVillas} <IconArrow width={16} height={16} />
          </Link>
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
              <li key={s.title} className="home-step" data-reveal>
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
                    {d.active ? t.home.visionNow : t.home.visionLater}
                  </span>
                </li>
              ))}
            </ul>
            <p className="fine-print">{t.home.visionNote}</p>
          </div>
          <div className="story-collage" data-reveal="image">
            <MediaFrame item={villaCover('105')} label={t.common.villaName('105')} className="collage-main" />
          </div>
        </div>
      </section>
    </>
  )
}
