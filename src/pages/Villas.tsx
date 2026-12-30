import { useLang } from '../i18n/LangContext'
import { Link, navigate, useQuery } from '../router'
import { useContent } from '../lib/liveContent'
import { pictured, villaCover } from '../data/media'
import { PageHero, VillaCard } from '../components/Blocks'
import { IconGlobeLine, IconPin } from '../components/Icons'

/**
 * Villas grouped by destination. Each destination gets a tab; one with villas
 * shows them, one without (a future destination) shows a "planned" panel.
 * Adding villas elsewhere only needs their destinationId in data/villas.ts.
 */
export function Villas() {
  const { villas, destinations, pictures } = useContent()
  const { t } = useLang()
  const query = useQuery()
  const countOf = (id: string) => villas.filter((v) => v.destinationId === id).length
  const fallback = destinations.find((d) => countOf(d.id) > 0)?.id ?? destinations[0].id
  const asked = query.get('bolge')
  const current = destinations.some((d) => d.id === asked) ? (asked as string) : fallback
  const list = villas.filter((v) => v.destinationId === current)
  const name = (id: string) => t.destinations[id as keyof typeof t.destinations] ?? id

  return (
    <>
      <PageHero eyebrow={t.villas.eyebrow} title={t.villas.title} text={t.villas.intro} media={pictured('page.villalar', pictures, villaCover('105'))} />
      <section className="villas-mosaic-section">
        <div className="container">
          <div className="dest-tabs-head">
            <p className="label">{t.villas.destTitle}</p>
          </div>
          <div className="dest-tabs" role="tablist" aria-label={t.villas.destTitle}>
            {destinations.map((d) => {
              const n = countOf(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={d.id === current}
                  aria-controls="dest-panel"
                  className={`dest-tab${d.id === current ? ' is-active' : ''}${n ? '' : ' is-planned'}`}
                  onClick={() => navigate(`/villalar?bolge=${d.id}`)}
                >
                  <span className="dest-tab-name">{name(d.id)}</span>
                  <span className="dest-tab-meta">{n ? t.villas.villaCount(n) : t.villas.soon}</span>
                </button>
              )
            })}
          </div>

          <div id="dest-panel" role="tabpanel" className="dest-panel" key={current}>
            {list.length > 0 ? (
              <>
                <div className="dest-panel-head">
                  <p className="dest-panel-place">
                    <IconPin width={16} height={16} /> {name(current)}
                  </p>
                  <p className="mosaic-lead">{t.villas.groups[current]?.lead ?? t.villas.villaCount(list.length)}</p>
                  {/* The text says every villa here has everything. */}
                  {t.villas.groups[current]?.text && list.every((v) => v.privatePool && v.heatedPool && v.jacuzzi && v.bbq && v.seaView) && <p className="dest-panel-text">{t.villas.groups[current].text}</p>}
                </div>
                <div className="villa-mosaic">
                  {list.map((v, i) => (
                    <div key={v.id} className="villa-mosaic-cell">
                      <VillaCard villa={v} index={i} variant="overlay" />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="dest-planned">
                <IconGlobeLine width={40} height={40} className="dest-planned-icon" />
                <span className="badge badge-muted">{t.home.visionLater}</span>
                <h2 className="display dest-planned-title">{name(current)}</h2>
                <p className="dest-planned-text">{t.villas.plannedText}</p>
                <p className="fine-print">{t.home.visionNote}</p>
                <div className="dest-planned-actions">
                  <button type="button" className="btn btn-pill btn-ink" onClick={() => navigate(`/villalar?bolge=${fallback}`)}>
                    {t.villas.seeOpen}
                  </button>
                  <Link to="/bilgi-talebi" className="btn btn-pill btn-line">{t.common.requestInfo}</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
