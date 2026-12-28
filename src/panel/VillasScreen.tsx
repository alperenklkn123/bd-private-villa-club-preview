import { FACT_LIMITS, type VillaFacts } from '../data/villas'
import { factLabels } from './describe'
import { same } from './merge'
import type { PanelApi } from './Panel'
import { SaveBar } from './SaveBar'
import { VillaTabs } from './VillaTabs'

const COUNTS = ['bedrooms', 'bathrooms', 'guestsMin', 'guestsMax'] as const
const SWITCHES = ['privatePool', 'heatedPool', 'jacuzzi', 'bbq', 'seaView'] as const

export function VillasScreen({ api, villaId }: { api: PanelApi; villaId: string }) {
  const all = api.draftOf('villas')
  const facts = all[villaId]
  const saved = api.saved.villas.value
  const changed = Object.keys(all).filter((id) => !same(all[id], saved[id]))

  const set = (patch: Partial<VillaFacts>) => {
    const next = { ...facts, ...patch }
    // The range can't turn around: the other end moves along.
    if (next.guestsMin > next.guestsMax) {
      if (patch.guestsMin !== undefined) next.guestsMax = next.guestsMin
      else next.guestsMin = next.guestsMax
    }
    api.edit('villas', { ...all, [villaId]: next })
  }
  const save = () => void api.commit('villas', all, `${changed.map((id) => `Villa ${id}`).join(', ')} kaydedildi. Sitede yenisi görünüyor.`)

  return (
    <>
      <h1>Villalar</h1>
      <VillaTabs ids={Object.keys(all)} current={villaId} screen="villalar" marked={changed} />
      <section aria-label={`Villa ${villaId} bilgileri`}>
        <ul className="rows">
          {COUNTS.map((k) => {
            const [min, max] = FACT_LIMITS[k]
            return (
              <li key={k} role="group" aria-label={factLabels[k]}>
                <span>{factLabels[k]}</span>
                <span className="stepper">
                  <button type="button" className="round" disabled={facts[k] <= min} onClick={() => set({ [k]: facts[k] - 1 })} aria-label="Azalt">−</button>
                  <output aria-live="polite">{facts[k]}</output>
                  <button type="button" className="round" disabled={facts[k] >= max} onClick={() => set({ [k]: facts[k] + 1 })} aria-label="Artır">+</button>
                </span>
              </li>
            )
          })}
        </ul>
        <h2>Özellikler</h2>
        <ul className="rows">
          {SWITCHES.map((k) => (
            <li key={k}>
              <label className="toggle">
                <span>{factLabels[k]}</span>
                <input type="checkbox" role="switch" checked={facts[k]} onChange={(e) => set({ [k]: e.target.checked })} />
              </label>
            </li>
          ))}
        </ul>
        {changed.includes(villaId) && (
          <p className="hint">Villa {villaId} için yazılan tanıtım yazısında da kişi, oda ve banyo sayısı geçiyor. O yazı kendiliğinden değişmez, onu da güncelletin.</p>
        )}
      </section>
      <SaveBar api={api} section="villas" onSave={save} />
    </>
  )
}
