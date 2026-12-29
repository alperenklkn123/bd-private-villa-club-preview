import { FACT_LIMITS, type VillaFacts } from '../data/villas'
import { factLabels } from './describe'

const COUNTS = ['bedrooms', 'bathrooms', 'guestsMin', 'guestsMax'] as const
const SWITCHES = ['privatePool', 'heatedPool', 'jacuzzi', 'bbq', 'seaView'] as const

interface Props {
  facts: VillaFacts
  change: (next: VillaFacts) => void
}

export function VillaCounts({ facts, change }: Props) {
  const set = (k: (typeof COUNTS)[number], n: number) => {
    const next = { ...facts, [k]: n }
    // The range can't turn around: the other end moves along.
    if (next.guestsMin > next.guestsMax) {
      if (k === 'guestsMin') next.guestsMax = next.guestsMin
      else next.guestsMin = next.guestsMax
    }
    change(next)
  }
  return (
    <ul className="rows">
      {COUNTS.map((k) => {
        const [min, max] = FACT_LIMITS[k]
        return (
          <li key={k} role="group" aria-label={factLabels[k]}>
            <span>{factLabels[k]}</span>
            <span className="stepper">
              <button type="button" className="round" disabled={facts[k] <= min} onClick={() => set(k, facts[k] - 1)} aria-label="Azalt">−</button>
              <output aria-live="polite">{facts[k]}</output>
              <button type="button" className="round" disabled={facts[k] >= max} onClick={() => set(k, facts[k] + 1)} aria-label="Artır">+</button>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function VillaSwitches({ facts, change }: Props) {
  return (
    <ul className="rows">
      {SWITCHES.map((k) => (
        <li key={k}>
          <label className="toggle">
            <span>{factLabels[k]}</span>
            <input type="checkbox" role="switch" checked={facts[k]} onChange={(e) => change({ ...facts, [k]: e.target.checked })} />
          </label>
        </li>
      ))}
    </ul>
  )
}
