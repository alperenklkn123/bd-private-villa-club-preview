import type { SVGProps } from 'react'
import { IconCalendarLine } from '../components/Icons'

type P = SVGProps<SVGSVGElement>
const line = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

const IconPen = (p: P) => (
  <svg {...line} {...p}><path d="m4 20 1-4.2L16.2 4.6a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L8.2 19 4 20ZM14 6.8l3.2 3.2" /></svg>
)
const IconClock = (p: P) => (
  <svg {...line} {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6M4 4v4.6h4.6M12 8v4.4l3 1.8" /></svg>
)

const IconHouse = (p: P) => (
  <svg {...line} {...p}><path d="M4 11.2 12 4.5l8 6.7M6 9.8V19.5h12V9.8M10 19.5v-5h4v5" /></svg>
)

export const SCREENS = [
  { to: '', title: 'Siteyi düzenle', Icon: IconPen },
  { to: 'villalar', title: 'Villalar', Icon: IconHouse },
  { to: 'takvim', title: 'Dolu tarihler', Icon: IconCalendarLine },
  { to: 'gecmis', title: 'Geçmiş', Icon: IconClock },
] as const

/** One menu: down the side on a computer, along the bottom on a phone. */
export function Nav({ screen }: { screen: string }) {
  return (
    <nav className="nav" aria-label="Ana menü">
      {SCREENS.map((s) => (
        <a key={s.to} href={`#${s.to}`} aria-current={s.to === screen ? 'page' : undefined}>
          <s.Icon width={22} height={22} />
          <span>{s.title}</span>
        </a>
      ))}
    </nav>
  )
}
