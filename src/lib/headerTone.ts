/**
 * What sits under the see-through phone header: 'dark' (a photo, a dark panel,
 * or a card dimmed by the stack) or 'light'. The header picks its colours from it.
 */
export type Tone = 'light' | 'dark'

// Bands that read as dark: photos, and the smoke bands whose dark veil sits in a
// background image (their background-color stays white, so it can't be measured).
const PHOTO = '.hero, .page-hero-media, .home-steps, .planner'

function luminance(color: string): number | null {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
  if (a < 0.5) return null
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

export function toneUnder(y: number): Tone {
  const blocks = [...document.querySelectorAll<HTMLElement>('main > section, .site-footer')]
  // Later blocks are painted over earlier ones when the stack overlaps them.
  let under: HTMLElement | null = null
  for (const b of blocks) {
    const r = b.getBoundingClientRect()
    if (r.top <= y && r.bottom > y) under = b
  }
  if (!under) return 'light'
  if (under.matches(PHOTO)) return 'dark'
  // A white card dimmed by the stack's veil never gets darker than mid-grey,
  // where the dark logo still reads better than the light one: use its own colour.
  // The part of the block right under the header may be a dark panel inside it.
  const x = window.innerWidth / 2
  for (let el: Element | null = document.elementsFromPoint(x, y).find((e) => under!.contains(e)) ?? under; el; el = el.parentElement) {
    const l = luminance(getComputedStyle(el).backgroundColor)
    if (l !== null) return l < 0.45 ? 'dark' : 'light'
    if (el === under) break
  }
  return 'light'
}
