import { useId } from 'react'

type FlagProps = { className?: string }

/**
 * Turkish flag drawn to the official construction (G = flag height = 20):
 * crescent circles r = G/4 and r = G/5 offset by G/16; star in a circle of
 * diameter G/4, one point toward the hoist. The square view is centred on the
 * crescent-and-star so it reads well inside a round badge.
 */
export function FlagTR({ className }: FlagProps) {
  return (
    <svg viewBox="2.47 0 20 20" className={className} shapeRendering="geometricPrecision" aria-hidden="true">
      <rect x="0" y="0" width="30" height="20" fill="#E30A17" />
      <circle cx="10" cy="10" r="5" fill="#fff" />
      <circle cx="11.25" cy="10" r="4" fill="#E30A17" />
      <polygon
        fill="#fff"
        points="15.420,10.000 17.147,9.439 17.147,7.622 18.215,9.092 19.943,8.531 18.875,10.000 19.943,11.469 18.215,10.908 17.147,12.378 17.147,10.561"
      />
    </svg>
  )
}

/** United Kingdom flag (Union Jack with counterchanged diagonals), centred square crop. */
export function FlagGB({ className }: FlagProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="15 0 30 30" className={className} shapeRendering="geometricPrecision" aria-hidden="true">
      <clipPath id={`gb-s-${id}`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`gb-t-${id}`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#gb-s-${id})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#gb-t-${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  )
}

/** Germany: three equal bands (official RAL colours as sRGB). */
export function FlagDE({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 30 30" className={className} aria-hidden="true">
      <rect width="30" height="10" fill="#000" />
      <rect y="10" width="30" height="10" fill="#D00" />
      <rect y="20" width="30" height="10" fill="#FFCE00" />
    </svg>
  )
}

/** Russia: three equal bands. */
export function FlagRU({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 30 30" className={className} aria-hidden="true">
      <rect width="30" height="10" fill="#fff" />
      <rect y="10" width="30" height="10" fill="#0039A6" />
      <rect y="20" width="30" height="10" fill="#D52B1E" />
    </svg>
  )
}
