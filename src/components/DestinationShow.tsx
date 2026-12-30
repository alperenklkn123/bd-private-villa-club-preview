import { useEffect, useState, type CSSProperties } from 'react'
import { useLang } from '../i18n/LangContext'
import type { DestinationSlide } from '../data/media'
import { useContent } from '../lib/liveContent'
import { IconPin } from './Icons'

interface Props {
  slides: DestinationSlide[]
  className?: string
  /** Time each photo stays before the next one sweeps in. */
  interval?: number
  /** Further down the page: load the first photo only when it comes near. */
  lazy?: boolean
}

/**
 * Photos of each destination in turn: the next photo sweeps in over the last
 * one like a curtain while slowly settling from a zoom, and a small label names
 * the place. Places without villas yet are marked "coming soon" so the photo
 * never suggests a villa that doesn't exist. With reduced motion the photos
 * only fade; the show pauses while the tab is hidden.
 */
export function DestinationShow({ slides, className = '', interval = 3000, lazy }: Props) {
  const { t, lang } = useLang()
  const { villas, slide } = useContent()
  const [index, setIndex] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)

  useEffect(() => {
    if (slides.length < 2) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      setIndex((i) => {
        setPrev(i)
        return (i + 1) % slides.length
      })
    }, interval)
    return () => window.clearInterval(id)
  }, [slides.length, interval])

  // The club may have taken a place off meanwhile.
  const held = slide ? slides.findIndex((s) => s.slot === slide) : -1
  const at = held < 0 ? index % slides.length : held
  const current = slides[at]
  const name = (id: string) => t.destinations[id as keyof typeof t.destinations] ?? id
  const hasVillas = villas.some((v) => v.destinationId === current.destinationId)

  return (
    <div className={`media dest-show${prev === null ? '' : ' has-moved'} ${className}`}>
      {slides.map((s, i) => (
        <img
          key={s.destinationId}
          src={s.src}
          alt={i === at ? s.alt?.[lang] ?? name(s.destinationId) : ''}
          aria-hidden={i === at ? undefined : true}
          className={i === at ? 'is-on' : i === prev ? 'is-prev' : undefined}
          data-pic={s.slot}
          data-focus={s.focus ? '' : undefined}
          style={s.focus ? ({ '--focus-x': s.focus } as CSSProperties) : undefined}
          loading={i === 0 && !lazy ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
      <p key={at} className="dest-show-tag" aria-live="polite">
        <IconPin width={12} height={12} />
        <span>{name(current.destinationId)}</span>
        {!hasVillas && <span className="dest-show-soon">· {t.villas.soon}</span>}
      </p>
    </div>
  )
}
