import { useCallback, useEffect, useRef, useState } from 'react'
import type { Villa } from '../data/villas'
import { useLang } from '../i18n/LangContext'
import { VillaCard } from './Blocks'
import { IconChevronL, IconChevronR } from './Icons'

/** Horizontal, snap-scrolling row of tall villa cards with prev/next buttons. */
export function VillaRail({ villas }: { villas: Villa[] }) {
  const { t } = useLang()
  const track = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setAtStart(el.scrollLeft <= 2)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2)
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const step = (dir: 1 | -1) => {
    const el = track.current
    const card = el?.querySelector<HTMLElement>('.club-rail-item')
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  return (
    <div className="club-rail-wrap">
      <div className="club-rail" ref={track} role="list">
        {villas.map((v, i) => (
          <div role="listitem" key={v.id} className="club-rail-item" data-reveal>
            <VillaCard villa={v} index={i} variant="overlay" />
          </div>
        ))}
      </div>
      <div className="club-rail-nav">
        <button type="button" className="rail-btn" onClick={() => step(-1)} disabled={atStart} aria-label={t.home.prev}>
          <IconChevronL width={18} height={18} />
        </button>
        <button type="button" className="rail-btn" onClick={() => step(1)} disabled={atEnd} aria-label={t.home.next}>
          <IconChevronR width={18} height={18} />
        </button>
      </div>
    </div>
  )
}
