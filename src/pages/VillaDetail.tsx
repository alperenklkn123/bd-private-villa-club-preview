import { useCallback, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { useMember } from '../member/MemberContext'
import { features as siteFeatures } from '../config'
import { useContent, useContentLoading } from '../lib/liveContent'
import { photosOf } from '../data/media'
import { Lightbox } from '../components/Lightbox'
import { PageHero, Spec } from '../components/Blocks'
import { VillaRail } from '../components/VillaRail'
import { VillaGallery } from '../components/VillaGallery'
import { VillaCalendar } from '../components/VillaCalendar'
import { IconBack, IconBath, IconBed, IconCamera, IconGrill, IconGuests, IconHeat, IconJacuzzi, IconPin, IconPool, IconSea } from '../components/Icons'
import { NotFound } from './NotFound'

/**
 * Static OpenStreetMap view centred on the villa; .map-pin sits at its centre.
 * On desktop it is wide enough to show Gelemiş and Kalkan for orientation.
 */
function mapEmbedUrl({ lat, lng }: { lat: number; lng: number }) {
  const bbox = [lng - 0.072, lat - 0.03, lng + 0.072, lat + 0.03].map((n) => n.toFixed(5)).join(',')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik`
}

export function VillaDetail({ id }: { id: string }) {
  const { t } = useLang()
  const { signedIn } = useMember()
  const [lightbox, setLightbox] = useState<number | null>(null)
  const closeLb = useCallback(() => setLightbox(null), [])
  const { villas, destinations } = useContent()
  const villa = villas.find((v) => v.id === id)
  const loading = useContentLoading()
  if (!villa) return loading ? <div className="villa-coming" aria-busy="true" /> : <NotFound />

  const name = t.common.villaName(villa.id)
  const media = photosOf(villa)
  const location = villa.at ?? destinations.find((d) => d.id === villa.destinationId)?.location
  const place = t.destinations[villa.destinationId as keyof typeof t.destinations] ?? villa.destinationId
  const cover = media[0]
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
            <VillaGallery items={media} label={name} onOpen={setLightbox} />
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
              <p className="villa-about">{t.villas.about[villa.id]}</p>
            </div>

            {features.length > 0 && (
              <div className="detail-block">
                <h2 className="h-sub">{t.villas.featuresTitle}</h2>
                <ul className="feature-list">
                  {features.map((f) => (
                    <li key={f.label}>{f.icon} <span>{f.label}</span></li>
                  ))}
                </ul>
              </div>
            )}

            <VillaCalendar key={villa.id} villaId={villa.id} />

            <div className="detail-block">
              <h2 className="h-sub">{t.villas.location}</h2>
              {/* The text describes Kalkan. */}
              <p>{villa.destinationId === 'kalkan' ? t.villas.locationText : place}</p>
              {location && (
                <figure className="map-card">
                  <div className="map-frame">
                    <iframe
                      title={`${t.villas.location} — ${place}`}
                      src={mapEmbedUrl(location)}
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
                      href={`https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.ui.villa.mapOpen}
                    </a>
                  </figcaption>
                </figure>
              )}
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
