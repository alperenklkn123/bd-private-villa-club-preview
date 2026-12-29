import { FACT_LIMITS, type VillaFacts } from '../data/villas'
import { factLabels } from './describe'
import { same } from './merge'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'

const COUNTS = ['bedrooms', 'bathrooms', 'guestsMin', 'guestsMax'] as const
const SWITCHES = ['privatePool', 'heatedPool', 'jacuzzi', 'bbq', 'seaView'] as const

export function VillaSheet({ api, villaId, onClose }: { api: PanelApi; villaId: string; onClose: () => void }) {
  const all = api.draftOf('villas')
  const facts = all[villaId]
  const changed = !same(facts, api.saved.villas.value[villaId])

  const set = (patch: Partial<VillaFacts>) => {
    const next = { ...facts, ...patch }
    // The range can't turn around: the other end moves along.
    if (next.guestsMin > next.guestsMax) {
      if (patch.guestsMin !== undefined) next.guestsMax = next.guestsMin
      else next.guestsMin = next.guestsMax
    }
    api.edit('villas', { ...all, [villaId]: next })
  }
  const save = () => api.commit('villas', all, `Villa ${villaId} kaydedildi.`)

  return (
    <Sheet title={`Villa ${villaId}`} api={api} section="villas" onSave={save} onClose={onClose}>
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
          <h3>Özellikler</h3>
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
          {changed && (
            <p className="hint">“Villa hakkında” yazısında da bu sayılar geçiyorsa ona dokunup düzeltin.</p>
          )}
    </Sheet>
  )
}
