import { useCallback, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { useMember } from '../member/MemberContext'
import { getVilla, villas } from '../data/villas'
import { villaCover, villaMedia } from '../data/media'
import { Lightbox } from '../components/Lightbox'
import { PageHero, Spec } from '../components/Blocks'
import { VillaRail } from '../components/VillaRail'
import { IconBack, IconBath, IconBed, IconCamera, IconGuests, IconPin, IconPool, IconSea } from '../components/Icons'
import { NotFound } from './NotFound'

export function VillaDetail({ id }: { id: string }) {
  const { t } = useLang()
  const { signedIn } = useMember()
  const [lightbox, setLightbox] = useState<number | null>(null)
  const closeLb = useCallback(() => setLightbox(null), [])
  const villa = getVilla(id)
  if (!villa) return <NotFound />

  const name = t.common.villaName(villa.id)
  const media = (villaMedia[villa.id] ?? []).filter((item) => item.src)
  const cover = villaCover(villa.id)
  const others = villas.filter((v) => v.id !== villa.id).slice(0, 3)
  const boolText = (b: boolean | null) => (b === null ? t.common.pending : b ? t.villas.yes : t.villas.no)

  return (
    <>
      <PageHero eyebrow={t.villas.eyebrow} title={name} media={cover}>
        <div className="villa-hero-actions">
          <Link to="/villalar" className="villa-hero-back">
            <IconBack width={16} height={16} /> {t.ui.villa.back}
          </Link>
          {media.length > 0 && (
            <button type="button" className="btn btn-pill btn-sm btn-glass" onClick={() => setLightbox(0)}>
              <IconCamera width={16} height={16} /> {t.ui.villa.photos(media.length)}
            </button>
          )}
        </div>
      </PageHero>

      <section className="section section-tight">
        <div className="container detail-layout">
          <div className="detail-main">
            <div className="spec-row">
              <Spec icon={<IconBed />} label={t.villas.bedrooms} value={villa.bedrooms} />
              <Spec icon={<IconBath />} label={t.villas.bathrooms} value={villa.bathrooms} />
              <Spec icon={<IconGuests />} label={t.villas.capacity} value={villa.capacity} />
            </div>

            <div className="detail-block">
              <h2 className="h-sub">
                {t.villas.aboutTitle} <span className="badge badge-muted">{t.villas.sampleText}</span>
              </h2>
              <p>{t.villas.aboutText(villa.id)}</p>
            </div>

            <div className="detail-block">
              <h2 className="h-sub">{t.villas.featuresTitle}</h2>
              <ul className="feature-list">
                <li><IconPool /> <span>{t.villas.pool}</span> <em>{boolText(villa.privatePool)}</em></li>
                <li><IconSea /> <span>{t.villas.view}</span> <em>{boolText(villa.seaView)}</em></li>
              </ul>
              <p className="fine-print">{t.villas.featuresPending}</p>
            </div>

            <div className="detail-block">
              <h2 className="h-sub">{t.villas.location}</h2>
              <p>{t.villas.locationText}</p>
              <figure className="map-card">
                <div className="map-frame">
                  <iframe
                    title={`${t.villas.location} — Kalkan`}
                    src="https://www.openstreetmap.org/export/embed.html?bbox=29.3655%2C36.2420%2C29.4655%2C36.2900&layer=mapnik&marker=36.2655%2C29.4140"
                    loading="lazy"
                    tabIndex={-1}
                    referrerPolicy="no-referrer"
                  />
                  <span className="map-pin" aria-hidden="true">
                    <IconPin width={22} height={22} />
                  </span>
                </div>
                <figcaption>
                  <span>
                    {t.ui.villa.mapCaption}{' '}
                    <span className="map-credit">
                      © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>
                    </span>
                  </span>
                  <a
                    className="text-link"
                    href="https://www.google.com/maps/search/?api=1&query=Kalkan%2C%20Ka%C5%9F%2C%20Antalya"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.ui.villa.mapOpen}
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>

          <aside className="detail-aside">
            <div className="usage-card">
              <p className="eyebrow on-dark">BD PRIVATE VILLA CLUB</p>
              <h2 className="h-sub on-dark-text">{t.villas.usageTitle}</h2>
              <p className="on-dark-muted">{t.villas.usageText}</p>
              <Link to={signedIn ? `/uye/talep?villa=${villa.id}` : '/uye'} className="btn btn-gold btn-block">
                {t.villas.usageCtaMember}
              </Link>
              <Link to={`/bilgi-talebi?villa=${villa.id}`} className="btn btn-outline-light btn-block">
                {t.villas.usageCtaInfo}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <h2 className="h-section">{t.villas.otherVillas}</h2>
        </div>
        <VillaRail villas={others} />
      </section>

      {lightbox !== null && media.length > 0 && (
        <Lightbox items={media} start={lightbox} label={name} onClose={closeLb} />
      )}
    </>
  )
}
