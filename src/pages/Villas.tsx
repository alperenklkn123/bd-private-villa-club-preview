import { useLang } from '../i18n/LangContext'
import { villas } from '../data/villas'
import { villaCover } from '../data/media'
import { PageHero, VillaCard } from '../components/Blocks'

export function Villas() {
  const { t } = useLang()
  return (
    <>
      <PageHero eyebrow={t.villas.eyebrow} title={t.villas.title} text={t.villas.intro} media={villaCover('105')} />
      <section className="villas-mosaic-section">
        <div className="container">
          <p className="mosaic-lead" data-reveal>{t.ui.villa.mosaicLead}</p>
          <div className="villa-mosaic">
            {villas.map((v, i) => (
              <div key={v.id} className="villa-mosaic-cell" data-reveal="image">
                <VillaCard villa={v} index={i} variant="overlay" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
