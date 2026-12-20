import { useCallback, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { useMember } from '../member/MemberContext'
import { features as siteFeatures } from '../config'
import { getVilla, villas } from '../data/villas'
import { villaCover, villaMedia } from '../data/media'
import { Lightbox } from '../components/Lightbox'
import { PageHero, Spec } from '../components/Blocks'
import { MediaFrame } from '../components/MediaFrame'
import { VillaRail } from '../components/VillaRail'
import { IconBack, IconBath, IconBed, IconCamera, IconGrill, IconGuests, IconHeat, IconJacuzzi, IconPin, IconPool, IconSea } from '../components/Icons'
import { NotFound } from './NotFound'

/** Photos shown on the page; the rest open in the lightbox. */
const GALLERY_PREVIEW = 7
const GALLERY_PREVIEW_WIDE = 5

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
  const features = [
    { on: villa.privatePool, icon: <IconPool />, label: t.villas.pool },
    { on: villa.heatedPool, icon: <IconHeat />, label: t.villas.heatedPool },
    { on: villa.jacuzzi, icon: <IconJacuzzi />, label: t.villas.jacuzzi },
    { on: villa.bbq, icon: <IconGrill />, label: t.villas.bbq },
    { on: villa.seaView, icon: <IconSea />, label: t.villas.view },
  ].filter((f) => f.on)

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

      {media.length > 1 && (
        <section className="section section-tight villa-gallery-section">
          <div className="container">
            <div className="villa-gallery-head">
              <h2 className="h-section">{t.villas.gallery}</h2>
              <button type="button" className="text-link" onClick={() => setLightbox(0)}>
                {t.ui.villa.photos(media.length)} <IconCamera width={16} height={16} />
              </button>
            </div>
            <div className="villa-gallery">
              {media.slice(0, GALLERY_PREVIEW).map((item, i) => (
                <button
                  key={item.driveId}
                  type="button"
                  className="villa-gallery-cell"
                  onClick={() => setLightbox(i)}
                  aria-label={`${name} — ${t.villas.photoN(i + 1, media.length)}`}
                >
                  <MediaFrame item={item} label={name} quiet small />
                  {/* Phones show 7 tiles, wider screens 5: each marks how many more there are */}
                  {i === GALLERY_PREVIEW - 1 && media.length > GALLERY_PREVIEW && (
                    <span className="villa-gallery-more more-phone">+{media.length - GALLERY_PREVIEW}</span>
                  )}
                  {i === GALLERY_PREVIEW_WIDE - 1 && media.length > GALLERY_PREVIEW_WIDE && (
                    <span className="villa-gallery-more more-wide">+{media.length - GALLERY_PREVIEW_WIDE}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-tight">
        <div className="container detail-layout">
          <div className="detail-main">
            <div className="spec-row">
              <Spec icon={<IconBed />} label={`${t.villas.bedrooms} · ${t.villas.layout(villa.layout)}`} value={villa.bedrooms} />
              <Spec icon={<IconBath />} label={t.villas.bathrooms} value={villa.bathrooms} />
              <Spec icon={<IconGuests />} label={t.villas.capacity} value={villa.capacity} />
            </div>

            <div className="detail-block">
              <h2 className="h-sub">
                {t.villas.aboutTitle}
              </h2>
              <p>{t.villas.about[villa.id]}</p>
            </div>

            <div className="detail-block">
              <h2 className="h-sub">{t.villas.featuresTitle}</h2>
              <ul className="feature-list">
                {features.map((f) => (
                  <li key={f.label}>{f.icon} <span>{f.label}</span></li>
                ))}
              </ul>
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
              {siteFeatures.memberPanel && (
                <Link to={signedIn ? `/uye/talep?villa=${villa.id}` : '/uye'} className="btn btn-gold btn-block">
                  {t.villas.usageCtaMember}
                </Link>
              )}
              <Link to={`/bilgi-talebi?villa=${villa.id}`} className={`btn btn-block ${siteFeatures.memberPanel ? 'btn-outline-light' : 'btn-gold'}`}>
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
