/**
 * What sits under the see-through phone header: 'dark' (a photo, a dark panel,
 * or a card dimmed by the stack) or 'light'. The header picks its colours from it.
 */
export type Tone = 'light' | 'dark'

// Bands that read as dark: photos, and the smoke bands whose dark veil sits in a
// background image (their background-color stays white, so it can't be measured).
const PHOTO = '.hero, .page-hero-media, .home-steps'

function luminance(color: string): number | null {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
  if (a < 0.5) return null
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

/** The page section painted at this height. */
function blockAt(y: number): HTMLElement | null {
  const blocks = [...document.querySelectorAll<HTMLElement>('main > section, .site-footer')]
  // Later blocks are painted over earlier ones when the stack overlaps them.
  let under: HTMLElement | null = null
  for (const b of blocks) {
    const r = b.getBoundingClientRect()
    if (r.top <= y && r.bottom > y) under = b
  }
  return under
}

/** Whether a button is passing behind the header: its dark shape would hide the logo. */
export function buttonUnder(height: number): boolean {
  const buttons = blockAt(height / 2)?.querySelectorAll('.btn') ?? []
  return [...buttons].some((b) => {
    const r = b.getBoundingClientRect()
    return r.bottom > 0 && r.top < height
  })
}

export function toneUnder(y: number): Tone {
  const under = blockAt(y)
  if (!under) return 'light'
  if (under.matches(PHOTO)) return 'dark'
  // A white card dimmed by the stack's veil never gets darker than mid-grey,
  // where the dark logo still reads better than the light one: use its own colour.
  // Walk down through everything painted at this point inside the block: a dark
  // panel, or the photo behind a card's text (.media has a dark background).
  const x = window.innerWidth / 2
  for (const el of document.elementsFromPoint(x, y)) {
    if (!under.contains(el)) continue
    // A button passing by is not the background (see buttonUnder): look behind it.
    if (el.closest('.btn')) continue
    const l = luminance(getComputedStyle(el).backgroundColor)
    if (l !== null) return l < 0.45 ? 'dark' : 'light'
  }
  return 'light'
}
