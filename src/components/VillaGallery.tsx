import { useCallback, useEffect, useRef, useState } from 'react'
import type { MediaItem } from '../data/media'
import { useLang } from '../i18n/LangContext'
import { MediaFrame } from './MediaFrame'
import { IconChevronL, IconChevronR, IconExpand } from './Icons'

interface Props {
  items: MediaItem[]
  label: string
  /** Opens the full-screen lightbox at this photo. */
  onOpen: (index: number) => void
}

/**
 * One photo at a time, swiped by hand (native scroll snapping), with the next
 * photo peeking in at the edge. Arrows for mouse users, a counter and a thin
 * progress line; tapping a photo opens it full screen.
 */
export function VillaGallery({ items, label, onOpen }: Props) {
  const { t, lang } = useLang()
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const n = items.length

  const update = useCallback(() => {
    const el = track.current
    const slide = el?.querySelector<HTMLElement>('.vg-slide')
    if (!el || !slide) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    setIndex(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / (slide.offsetWidth + gap)))))
  }, [n])

  useEffect(() => {
    const el = track.current
    if (!el) return
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const goTo = (i: number) => {
    const el = track.current
    const slide = el?.querySelectorAll<HTMLElement>('.vg-slide')[i]
    if (!el || !slide) return
    setIndex(i) // don't wait for the smooth scroll to report back
    el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  const caption = (item: MediaItem) => {
    const text = item.alt?.[lang] ?? ''
    return text.includes('—') ? text.split('—').pop()!.trim() : text
  }

  return (
    <div className="vg" role="region" aria-roledescription="carousel" aria-label={`${label} — ${t.villas.gallery}`}>
      <div
        className="vg-track"
        ref={track}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.min(n - 1, index + 1)) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.max(0, index - 1)) }
        }}
      >
        {items.map((item, i) => (
          <button
            key={item.driveId}
            type="button"
            className="vg-slide"
            onClick={() => onOpen(i)}
            aria-label={`${label} — ${t.villas.photoN(i + 1, n)}: ${caption(item)}`}
          >
            <MediaFrame item={item} label={label} quiet eager={i < 2} />
            <span className="vg-zoom" aria-hidden="true"><IconExpand width={16} height={16} /></span>
          </button>
        ))}
      </div>

      <div className="vg-bar">
        <p className="vg-count" aria-live="polite">
          <span className="vg-num">{String(index + 1).padStart(2, '0')}</span>
          <span className="vg-of">/ {String(n).padStart(2, '0')}</span>
          <span className="vg-caption">{caption(items[index])}</span>
        </p>
        <div className="vg-nav">
          <button type="button" className="rail-btn" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label={t.common.prev}>
            <IconChevronL width={18} height={18} />
          </button>
          <button type="button" className="rail-btn" onClick={() => goTo(index + 1)} disabled={index === n - 1} aria-label={t.common.nextImg}>
            <IconChevronR width={18} height={18} />
          </button>
        </div>
      </div>
      <div className="vg-progress" aria-hidden="true">
        <span style={{ width: `${((index + 1) / n) * 100}%` }} />
      </div>
      <p className="vg-hint">{t.ui.villa.swipeHint}</p>
    </div>
  )
}
