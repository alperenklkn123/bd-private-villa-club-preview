import { useLang } from '../i18n/LangContext'
import { villas } from '../data/villas'
import { PageHero, VillaCard } from '../components/Blocks'

export function Villas() {
  const { t } = useLang()
  return (
    <>
      <PageHero eyebrow={t.villas.eyebrow} title={t.villas.title} text={t.villas.intro} />
      <section className="section section-tight">
        <div className="container villa-grid">
          {villas.map((v, i) => (
            <VillaCard key={v.id} villa={v} index={i} />
          ))}
        </div>
      </section>
    </>
  )
}
