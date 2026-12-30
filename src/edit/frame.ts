import { originals } from '../i18n/texts'
import { showDraft } from '../lib/liveContent'
import { navigate } from '../router'

/**
 * The site inside the panel: tapping something tells the panel what it is instead of
 * following links. Pages only name their photos and packages (data-pic, data-pkg). Each text arrives with an invisible
 * tag naming its address; the tag is taken off here as soon as the text is on the page.
 */

export type Pick =
  | { kind: 'text'; path: string }
  | { kind: 'villa' | 'calendar' | 'map' | 'photos'; villaId: string }
  | { kind: 'package'; id: string }
  /** A page's own photo, see data/pictures.ts. */
  | { kind: 'picture'; slot: string }
  | { kind: 'contact' }
  | { kind: 'photo'; src: string }
export type FromSite = { bd: 'ready' } | { bd: 'page'; path: string } | { bd: 'pick'; pick: Pick } | { bd: 'locked' } | { bd: 'nothing' }
export type ToSite = { bd: 'draft'; content: Record<string, unknown> } | { bd: 'go'; path: string } | { bd: 'lock'; on: boolean } | { bd: 'done' }

/** Grows with the texts the club adds. */
const PATHS = [...originals.keys()]
const places = new Map(PATHS.map((path, i) => [path, i]))
const DIGITS = '\u200c\u200d\u2060\u2062'
const TAG = new RegExp(`\u2063([${DIGITS}]+)\u2063`, 'g')
const mark = (path: string, text: string) => {
  if (!text) return text
  const at = places.get(path) ?? PATHS.push(path) - 1
  places.set(path, at)
  return `${text}\u2063${[...at.toString(4)].map((d) => DIGITS[Number(d)]).join('')}\u2063`
}

function untag(node: Node) {
  const text = node.nodeValue ?? ''
  if (!text.includes('\u2063')) return
  const [, digits] = [...text.matchAll(TAG)][0] ?? []
  if (digits) node.parentElement?.setAttribute('data-ed', PATHS[parseInt([...digits].map((c) => DIGITS.indexOf(c)).join(''), 4)])
  node.nodeValue = text.replace(TAG, '')
}

function untagAll(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return untag(root)
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) untag(walker.currentNode)
}

const STYLE = `
  #intro, .contact-fab { display: none !important }
  [data-reveal] { opacity: 1 !important; transform: none !important; clip-path: none !important; transition: none !important }
  [data-ed], [data-pkg], .map-card, .spec-row, .feature-list, .vcal, .contact-list, .club-rail-item, .media img, .media video { cursor: pointer }
  /* Sections sliding over each other would cover what is being changed. */
  main > section { position: relative !important; top: auto !important; transform: none !important }
  main > section::after { opacity: 0 !important }
  main [data-ed]:not([data-ed] *, .pkg-card *, .club-rail-item *, .vcal *, .spec-row *, .feature-list *), footer [data-ed]:not(.contact-list *),
  main .pkg-card, main .map-card, main .spec-row, main .feature-list, main .vcal, footer .contact-list {
    outline: 1px dashed rgb(184 151 90 / .6); outline-offset: 4px; border-radius: 3px
  }
  @media (hover: hover) { [data-ed]:hover, .spec-row:hover, .feature-list:hover, .vcal:hover, .contact-list:hover { outline-style: solid !important } }
  /* A tap goes to what is around them: the field's label, the map's card. */
  main input, main textarea, main select, iframe { pointer-events: none !important }
  .bd-on { outline: 3px solid #b8975a !important; outline-offset: 5px !important }
`

/** Buttons that only move things on the page keep working. */
const WORKING = '.menu-toggle, .rail-btn, .vg-nav button, .vcal-nav button'
/** These also show something that would stay hidden otherwise, such as the answer to a question. */
const SHOWS_MORE = '.faq button, .segmented button, button.dest-tab'

const send = (message: FromSite) => window.parent.postMessage(message, window.location.origin)

function find(e: MouseEvent): { el: Element; pick: Pick } | { go: string } | null {
  const target = e.target as Element
  const villaId = /^\/villalar\/(\d+)/.exec(window.location.pathname)?.[1]
  const card = target.closest('.club-rail-item, .villa-card')
  const to = card?.querySelector('a[href*="/villalar/"]') ?? target.closest('a[href*="/villalar/"]')
  if (to) return { go: new URL((to as HTMLAnchorElement).href).pathname }

  const contact = target.closest('.contact-list')
  if (contact) return { el: contact, pick: { kind: 'contact' } }
  const calendar = target.closest('.vcal')
  if (calendar && villaId) return { el: calendar, pick: { kind: 'calendar', villaId } }
  const facts = target.closest('.spec-row, .feature-list')
  if (facts && villaId) return { el: facts, pick: { kind: 'villa', villaId } }
  const map = target.closest('.map-card')
  if (map && villaId) return { el: map, pick: { kind: 'map', villaId } }
  const text = target.closest('[data-ed]')
  const pkg = target.closest('[data-pkg]')
  // On a card everything belongs to the package; in the table the words are the same for all.
  if (pkg && (!text || pkg.matches('.pkg-card'))) return { el: pkg, pick: { kind: 'package', id: pkg.getAttribute('data-pkg') ?? '' } }
  if (text) return { el: text, pick: { kind: 'text', path: text.getAttribute('data-ed') ?? '' } }
  // Photos often lie under a shade.
  const photo = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.matches('img:not([aria-hidden]), video'))
  const slot = photo?.getAttribute('data-pic')
  if (photo && slot) return { el: photo.closest('.dest-show') ?? photo, pick: { kind: 'picture', slot } }
  if (photo && villaId) return { el: photo, pick: { kind: 'photos', villaId } }
  if (photo) return { el: photo, pick: { kind: 'photo', src: (photo as HTMLImageElement).currentSrc } }
  return null
}

/** Something typed in the panel isn't saved yet. */
let locked = false
let chosen: Element | null = null
function choose(el: Element | null) {
  chosen?.classList.remove('bd-on')
  chosen = el
  el?.classList.add('bd-on')
}

/** Only to look at: nothing can be tapped, links stay on the page. */
export function startPreview() {
  const style = document.createElement('style')
  style.textContent = '#intro, .contact-fab { display: none !important }'
  document.head.append(style)
  window.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('a, form button')) return
    e.preventDefault()
    e.stopPropagation()
  }, true)
  window.addEventListener('message', (e: MessageEvent<ToSite>) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return
    if (e.data.bd === 'draft') showDraft(e.data.content, undefined)
    else if (e.data.bd === 'go') navigate(e.data.path)
  })
  send({ bd: 'ready' })
}

export function startEditing() {
  const style = document.createElement('style')
  style.textContent = STYLE
  document.head.append(style)

  let page = ''
  const tellPage = () => {
    if (page === window.location.pathname) return
    page = window.location.pathname
    choose(null)
    send({ bd: 'page', path: page })
  }
  new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'characterData') untag(c.target)
      else c.addedNodes.forEach(untagAll)
    }
    // Some lists rebuild an item when its title changes.
    const path = chosen?.getAttribute('data-ed')
    if (path && !chosen?.isConnected) choose(document.querySelector(`[data-ed="${path}"]`))
    tellPage()
  }).observe(document.body, { childList: true, characterData: true, subtree: true })

  window.addEventListener('click', (e) => {
    if ((e.target as Element).closest(WORKING)) return
    if (locked || !(e.target as Element).closest(SHOWS_MORE)) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (locked) return send({ bd: 'locked' })
    const found = find(e)
    if (!found) return send({ bd: 'nothing' })
    if ('go' in found) return navigate(found.go)
    choose(found.el)
    send({ bd: 'pick', pick: found.pick })
    // The form covers the lower part of a phone: what is being changed moves above it.
    if (window.innerWidth < 900) {
      const { top } = found.el.getBoundingClientRect()
      window.scrollBy({ top: top - Math.max(90, window.innerHeight * 0.16), behavior: 'smooth' })
    }
  }, true)
  window.addEventListener('submit', (e) => e.preventDefault(), true)

  window.addEventListener('message', (e: MessageEvent<ToSite>) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return
    if (e.data.bd === 'draft') showDraft(e.data.content, mark)
    else if (e.data.bd === 'go') navigate(e.data.path)
    else if (e.data.bd === 'lock') locked = e.data.on
    else if (e.data.bd === 'done') choose(null)
  })
  send({ bd: 'ready' })
  tellPage()
}
