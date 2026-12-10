import { useEffect } from 'react'

const PHONE = '(max-width: 899px)'

/**
 * Phones: each page section pins once it has been read and the next one slides
 * over it like a stacked card; scrolling up lets the top card fall away again.
 * A section taller than the screen pins only when its bottom reaches the
 * screen's bottom, so nothing is skipped. The covered card recedes (shrinks a
 * little and dims) as the next one covers it.
 */
export function useStackedSections(path: string) {
  useEffect(() => {
    const root = document.documentElement
    const phone = window.matchMedia(PHONE)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let sections: HTMLElement[] = []
    // Where each section's bottom sits on screen once it is pinned.
    let pinnedBottom: number[] = []
    let frame = 0
    let active = false

    const measure = () => {
      const vh = window.innerHeight
      pinnedBottom = sections.map((s) => Math.min(vh, s.offsetHeight))
      sections.forEach((s) => {
        const top = Math.min(0, vh - s.offsetHeight)
        s.style.setProperty('--stick-top', `${top}px`)
        s.style.setProperty('--origin-y', `${-top + vh / 2}px`)
      })
    }

    const paint = () => {
      frame = 0
      sections.forEach((s, i) => {
        const next = sections[i + 1]
        // 0 until the next card starts sliding over the pinned one, 1 once it covers it.
        const bottom = pinnedBottom[i]
        const cover = next && bottom ? Math.min(1, Math.max(0, (bottom - next.getBoundingClientRect().top) / bottom)) : 0
        s.style.setProperty('--cover', cover.toFixed(3))
      })
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const onResize = () => {
      measure()
      onScroll()
    }
    const resizes = new ResizeObserver(onResize)

    const disable = () => {
      if (!active) return
      active = false
      root.classList.remove('stack-on', 'stack-calm')
      resizes.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(frame)
      frame = 0
      sections.forEach((s) => ['--stick-top', '--origin-y', '--cover'].forEach((v) => s.style.removeProperty(v)))
    }

    const enable = () => {
      disable()
      sections = [...document.querySelectorAll<HTMLElement>('main > section')]
      if (!phone.matches || sections.length < 2) return
      active = true
      root.classList.add('stack-on')
      root.classList.toggle('stack-calm', calm.matches)
      sections.forEach((s) => resizes.observe(s))
      measure()
      paint()
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)
    }

    enable()
    phone.addEventListener('change', enable)
    return () => {
      phone.removeEventListener('change', enable)
      disable()
    }
  }, [path])
}
