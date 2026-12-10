import { useEffect, type RefObject } from 'react'

/**
 * Hero depth on scroll: sets --hero-p (0 → 1 over the hero's height) so CSS can
 * drift the copy down, fade it and zoom the media slightly. Off for reduced motion.
 */
export function useHeroDepth(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const progress = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight))
      hero.style.setProperty('--hero-p', progress.toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [ref])
}
