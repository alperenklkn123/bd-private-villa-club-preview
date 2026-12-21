import { useEffect, useState, type CSSProperties } from 'react'
import { useLang } from '../i18n/LangContext'
import type { DestinationSlide } from '../data/media'
import { villas } from '../data/villas'
import { IconPin } from './Icons'

interface Props {
  slides: DestinationSlide[]
  className?: string
  /** Time each photo stays before cross-fading to the next. */
  interval?: number
}

/**
 * Photos of each destination, cross-fading in turn, with a small label naming
 * the place. Places without villas yet are marked "coming soon" so the photo
 * never suggests a villa that doesn't exist. With reduced motion the photos
 * only fade (no zoom); the show pauses while the tab is hidden.
 */
export function DestinationShow({ slides, className = '', interval = 2000 }: Props) {
  const { t, lang } = useLang()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      setIndex((i) => (i + 1) % slides.length)
    }, interval)
    return () => window.clearInterval(id)
  }, [slides.length, interval])

  const current = slides[index]
  const name = (id: string) => t.destinations[id as keyof typeof t.destinations] ?? id
  const hasVillas = villas.some((v) => v.destinationId === current.destinationId)

  return (
    <div className={`media dest-show ${className}`}>
      {slides.map((s, i) => (
        <img
          key={s.destinationId}
          src={s.src}
          alt={i === index ? s.alt[lang] : ''}
          aria-hidden={i === index ? undefined : true}
          className={i === index ? 'is-on' : undefined}
          data-focus={s.focus ? '' : undefined}
          style={s.focus ? ({ '--focus-x': s.focus } as CSSProperties) : undefined}
          loading={i === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
      <p className="dest-show-tag" aria-live="polite">
        <IconPin width={12} height={12} />
        <span>{name(current.destinationId)}</span>
        {!hasVillas && <span className="dest-show-soon">· {t.villas.soon}</span>}
      </p>
    </div>
  )
}
