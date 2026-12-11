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
  const minVisible = reduced ? 500 : 2650
  const wait = Math.max(0, minVisible - performance.now())
  window.setTimeout(() => {
    intro.classList.add('intro-out')
    // Children fade first; only the curtain's own lift ends the intro.
    intro.addEventListener('transitionend', (e) => {
      if (e.target === intro) remove()
    })
    window.setTimeout(remove, reduced ? 600 : 1700) // in case transitionend never fires
  }, wait)
}
