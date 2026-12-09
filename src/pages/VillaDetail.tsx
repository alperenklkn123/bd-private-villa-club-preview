import { useCallback, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n/LangContext'
import { useMember } from '../member/MemberContext'
import { getVilla, villas } from '../data/villas'
import { readyCount, villaMedia } from '../data/media'
import { MediaFrame } from '../components/MediaFrame'
import { Lightbox } from '../components/Lightbox'
import { Spec, VillaCard } from '../components/Blocks'
import { IconBack, IconBath, IconBed, IconCamera, IconGuests, IconInfo, IconPin, IconPool, IconSea } from '../components/Icons'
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
  const ready = readyCount(media)
  const others = villas.filter((v) => v.id !== villa.id).slice(0, 3)
  const boolText = (b: boolean | null) => (b === null ? t.common.pending : b ? t.villas.yes : t.villas.no)

  return (
    <>
      <section className="villa-hero">
        <div className="container">
          <Link to="/villalar" className="back-link">
            <IconBack width={16} height={16} /> {t.villas.title}
          </Link>
        </div>
        <div className="container gallery">
          {media.slice(0, 5).map((m, i) => (
            <button
              key={m.driveId}
              type="button"
              className={`gallery-cell ${i === 0 ? 'gallery-main' : ''}`}
              onClick={() => setLightbox(i)}
              aria-label={`${t.villas.openGallery} — ${t.villas.photoN(i + 1, media.length)}`}
            >
              <MediaFrame item={m} label={i === 0 ? name : undefined} quiet={i !== 0} tone={i + Number(villa.id)} eager={i === 0} />
            </button>
          ))}
          <button type="button" className="btn btn-light btn-sm gallery-open" onClick={() => setLightbox(0)}>
            <IconCamera width={16} height={16} /> {t.villas.openGallery} · {media.length}
          </button>
        </div>
        {ready === 0 && (
          <div className="container">
            <p className="notice notice-quiet">
              <IconInfo width={16} height={16} /> {t.media.galleryPending(media.length)}
            </p>
          </div>
        )}
      </section>

      <section className="section section-tight">
        <div className="container detail-layout">
          <div className="detail-main">
            <p className="eyebrow">
              <IconPin width={14} height={14} /> {t.destinations.kalkan}
            </p>
            <h1 className="h-page">{name}</h1>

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
              <div className="map-placeholder">
                <IconPin width={28} height={28} />
                <span>Kalkan · Kaş · Antalya</span>
                <small>{t.villas.mapPending}</small>
              </div>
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
          <div className="villa-grid villa-grid-3">
            {others.map((v, i) => (
              <VillaCard key={v.id} villa={v} index={i + 1} />
            ))}
          </div>
        </div>
      </section>

      {lightbox !== null && media.length > 0 && (
        <Lightbox items={media} start={lightbox} label={name} onClose={closeLb} />
      )}
    </>
  )
}
