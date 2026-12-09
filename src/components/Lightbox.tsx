import { useEffect, useRef, useState, type TouchEvent } from 'react'
import type { MediaItem } from '../data/media'
import { useLang } from '../i18n/LangContext'
import { MediaFrame } from './MediaFrame'
import { IconChevronL, IconChevronR, IconClose } from './Icons'

interface Props {
  items: MediaItem[]
  start: number
  label: string
  onClose: () => void
}

export function Lightbox({ items, start, label, onClose }: Props) {
  const { t } = useLang()
  const [i, setI] = useState(start)
  const touchX = useRef<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const n = items.length
  const go = (d: number) => setI((x) => (x + d + n) % n)

  useEffect(() => {
    closeRef.current?.focus()
    document.body.classList.add('no-scroll')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % n)
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [n, onClose])

  const onTouchStart = (e: TouchEvent) => (touchX.current = e.touches[0].clientX)
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
    touchX.current = null
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${label} — ${t.villas.gallery}`}>
      <div className="lightbox-bar">
        <span>{t.villas.photoN(i + 1, n)}</span>
        <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
          <IconClose width={24} height={24} />
        </button>
      </div>
      <div className="lightbox-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button type="button" className="icon-btn lb-prev" onClick={() => go(-1)} aria-label={t.common.prev}>
          <IconChevronL width={28} height={28} />
        </button>
        <MediaFrame item={items[i]} label={`${label} · ${i + 1}`} tone={i} className="lightbox-media" />
        <button type="button" className="icon-btn lb-next" onClick={() => go(1)} aria-label={t.common.nextImg}>
          <IconChevronR width={28} height={28} />
        </button>
      </div>
      <p className="lightbox-file">
        {t.media.source}: {items[i].fileName}
      </p>
    </div>
  )
}
