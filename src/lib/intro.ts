/**
 * Lifts the opening curtain from index.html once the app has rendered and the
 * short logo animation has had time to play (or straight away when skipped).
 */
export function liftIntro() {
  const intro = document.getElementById('intro')
  if (!intro) return
  const remove = () => intro.remove()
  if (document.documentElement.classList.contains('intro-skip')) {
    remove()
    return
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const minVisible = reduced ? 500 : 1750
  const wait = Math.max(0, minVisible - performance.now())
  window.setTimeout(() => {
    intro.classList.add('intro-out')
    intro.addEventListener('transitionend', remove, { once: true })
    window.setTimeout(remove, 1200) // in case transitionend never fires
  }, wait)
}
