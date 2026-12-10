/** Eased page scroll to `top`; stops if the visitor scrolls or touches meanwhile. */
export function glideTo(top: number) {
  const start = window.scrollY
  const distance = top - start
  if (Math.abs(distance) < 2) return
  const duration = Math.min(1400, 650 + Math.abs(distance) * 0.45)
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  let begin = 0
  let stopped = false
  const stop = () => {
    stopped = true
  }
  window.addEventListener('wheel', stop, { once: true, passive: true })
  window.addEventListener('touchstart', stop, { once: true, passive: true })
  const step = (now: number) => {
    if (stopped) return
    if (!begin) begin = now
    const progress = Math.min(1, (now - begin) / duration)
    window.scrollTo({ top: start + distance * ease(progress), behavior: 'instant' })
    if (progress < 1) requestAnimationFrame(step)
    else {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
  }
  requestAnimationFrame(step)
}
