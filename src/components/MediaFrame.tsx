import type { CSSProperties } from 'react'
import type { MediaItem } from '../data/media'
import { useLang } from '../i18n/LangContext'
import { IconCamera, IconPlay } from './Icons'

interface Props {
  item?: MediaItem
  label?: string
  className?: string
  /** Hide the caption (e.g. small thumbnails). */
  quiet?: boolean
  /** Variation index for placeholder tone so grids don't look identical. */
  tone?: number
  eager?: boolean
  /** Use the small preview file when there is one (gallery grids). */
  small?: boolean
}

/**
 * Shows a real image/video only when a prepared local file exists (`src`).
 * Otherwise renders a clearly labelled placeholder — never a stock photo.
 */
export function MediaFrame({ item, label, className = '', quiet, tone = 0, eager, small }: Props) {
  const { t, lang } = useLang()
  const alt = item?.alt?.[lang] ?? label ?? ''

  if (item?.src) {
    if (item.kind === 'video') {
      return (
        <div className={`media ${className}`}>
          <video
            src={item.src}
            poster={item.poster ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload={eager ? 'auto' : 'metadata'}
            aria-label={alt}
            data-pic={item.slot}
            data-focus={item.focus ? '' : undefined}
            style={item.focus ? ({ '--focus-x': item.focus } as CSSProperties) : undefined}
          />
        </div>
      )
    }
    return (
      <div className={`media ${className}`}>
        <img
          src={(small && item.thumb) || item.src}
          alt={alt}
          data-pic={item.slot}
          data-focus={item.focus ? '' : undefined}
          style={item.focus ? ({ '--focus-x': item.focus } as CSSProperties) : undefined}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    )
  }

  const isVideo = item?.kind === 'video'
  return (
    <div
      className={`media media-placeholder tone-${tone % 5} ${className}`}
      role="img"
      aria-label={`${label ?? ''} — ${isVideo ? t.media.videoPending : t.media.pending}`}
    >
      {!quiet && (
        <div className="media-caption">
          {isVideo ? <IconPlay /> : <IconCamera />}
          <span>
            {label && <strong>{label}</strong>}
            <span>{isVideo ? t.media.videoPending : t.media.pending}</span>
          </span>
        </div>
      )}
    </div>
  )
}
