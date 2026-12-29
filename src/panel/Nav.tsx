import type { SVGProps } from 'react'
import { IconCalendarLine, IconPhone } from '../components/Icons'
import type { Section } from './describe'

type P = SVGProps<SVGSVGElement>
const line = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

const IconPlanner = (p: P) => (
  <svg {...line} {...p}><path d="M3 5h18M3 12h18M3 19h18" opacity=".45" /><path d="M5 5h6M12 12h7M7 19h5" strokeWidth={4.2} strokeLinecap="butt" /></svg>
)
const IconHouse = (p: P) => (
  <svg {...line} {...p}><path d="M3.5 11 12 4l8.5 7M6 9.2V20h12V9.2M10 20v-5.5h4V20" /></svg>
)
const IconClock = (p: P) => (
  <svg {...line} {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6M4 4v4.6h4.6M12 8v4.4l3 1.8" /></svg>
)

export const SCREENS = [
  { to: '', title: 'Özet', Icon: IconPlanner },
  { to: 'doluluk', title: 'Doluluk', Icon: IconCalendarLine },
  { to: 'villalar', section: 'villas', title: 'Villalar', Icon: IconHouse },
  { to: 'iletisim', section: 'contact', title: 'İletişim', Icon: IconPhone },
  { to: 'gecmis', title: 'Geçmiş', Icon: IconClock },
] as const satisfies readonly { to: string; section?: Section; title: string; Icon: (p: P) => React.JSX.Element }[]

/** One menu: down the side on a computer, along the bottom on a phone. */
export function Nav({ screen, isDirty }: { screen: string; isDirty: (section: Section) => boolean }) {
  return (
    <nav className="nav" aria-label="Ana menü">
      {SCREENS.map((s) => {
        const dirty = 'section' in s && isDirty(s.section)
        return (
          <a key={s.to} href={`#${s.to}`} aria-current={s.to === screen ? 'page' : undefined}>
            <s.Icon width={22} height={22} />
            <span>{s.title}</span>
            {dirty && <i className="nav-dot"><span className="sr-only">, kaydedilmemiş değişiklik var</span></i>}
          </a>
        )
      })}
    </nav>
  )
}
