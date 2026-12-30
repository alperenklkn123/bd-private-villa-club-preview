import { isLang, type Lang } from './lang.ts'
import type { Collection } from '../data/collection.ts'
import { isAddedItem, LIST_IDS, LISTS, orderOf, pathOf, type Lists } from '../data/lists.ts'
import { isAddedPackage, type MembershipPackage } from '../data/packages.ts'
import type { Villa } from '../data/villas.ts'
import { aboutFromFacts, anyNumber, anyTerm, isOtherTerm } from './collectionTexts.ts'
import { tr, type Dict } from './tr.ts'

/**
 * Texts the club changed in its panel: "home.heroSub" -> the new text, per language.
 * Everything not in here keeps the text in src/i18n.
 */
export type Texts = Partial<Record<Lang, Record<string, string>>>

const MAX = 3000

/** Visits every plain text of a dictionary with its address; functions stay as they are. */
export function mapTexts<T>(node: T, change: (path: string, text: string) => string, at = ''): T {
  if (typeof node === 'string') return change(at, node) as T
  if (typeof node !== 'object' || node === null) return node
  const inside = (k: string) => (at ? `${at}.${k}` : k)
  if (Array.isArray(node)) return node.map((v, i) => mapTexts(v, change, inside(String(i)))) as T
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, mapTexts(v, change, inside(k))])) as T
}

export function collect(dict: unknown): Map<string, string> {
  const found = new Map<string, string>()
  mapTexts(dict, (path, text) => {
    // Not a text people read.
    if (path !== 'meta.locale') found.set(path, text)
    return text
  })
  return found
}

/** Every text that can be changed, with the one in the code. */
export const originals = collect(tr)

/**
 * A text the club can write: one of the site's, or one for something it added. What was
 * typed when a villa or place was added lies with it (data/collection.ts); a later change comes here.
 */
export const isText = (path: string) =>
  originals.has(path) || isAddedItem(path) || /^(villas\.about\.[1-9]\d{2,3}|destinations\.yer-\d{1,3}|packages\.tagline\.paket-[1-9]\d{0,2})$/.test(path)

/** One line without stray spaces, keeping the space the original has at its ends ("Villanız. " + "Kulübünüz."). */
export function tidy(path: string, typed: string): string {
  const original = originals.get(path) ?? ''
  const text = typed.replace(/[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}]+/gu, ' ').trim()
  return text && (/^\s/.exec(original)?.[0] ?? '') + text + (/\s$/.exec(original)?.[0] ?? '')
}

/** Checks changed texts. Ones the site no longer has are left out; an empty or endless one refuses everything. */
export function parseTexts(v: unknown): Texts | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const result: Texts = {}
  for (const [lang, given] of Object.entries(v)) {
    if (!isLang(lang) || typeof given !== 'object' || given === null || Array.isArray(given)) return null
    const texts: Record<string, string> = {}
    for (const [path, text] of Object.entries(given)) {
      if (!isText(path)) continue
      if (typeof text !== 'string' || text.length > MAX) return null
      const clean = tidy(path, text)
      if (!clean) return null
      texts[path] = clean
    }
    result[lang] = texts
  }
  return result
}

export interface Site {
  collection: Collection
  altered: boolean
  villas: Villa[]
  texts: Texts
  lists: Lists
  packages: MembershipPackage[]
}

type Marker = (path: string, text: string) => string

/** Puts each list in the club's order. `text` finds the words of an item it added; one without them is left out. */
function arrange(t: Dict, lists: Lists, text: (path: string) => string | undefined) {
  for (const id of LIST_IDS) {
    const steps = id.split('.')
    const last = steps.pop()!
    const parent = steps.reduce<unknown>((node, k) => (node as Record<string, unknown>)[k], t) as Record<string, unknown[]>
    const { size, fields } = LISTS[id]
    const items = orderOf(lists, id).flatMap((key): unknown[] => {
      const given = parent[last][Number(key)]
      // `at` stays with an item wherever it moves; the benefits' icons follow it.
      if (given !== undefined) return [typeof given === 'object' ? { ...given, at: Number(key) } : given]
      if (!fields.length) return [text(pathOf(id, key))].filter((v) => v !== undefined)
      const words = fields.map((f) => [f, text(pathOf(id, key, f))] as const)
      return words.every(([, v]) => v !== undefined) ? [{ ...Object.fromEntries(words), at: size + Number(key.slice(1)) - 1 }] : []
    })
    if (items.length) parent[last] = items
  }
}

/** A dictionary with the club's own changes, villas, places and packages in it. */
export function dress(dict: Dict, lang: Lang, { collection, altered, villas, texts, lists, packages }: Site, mark?: Marker): Dict {
  const changed = texts[lang]
  const added = villas.filter((v) => Object.hasOwn(collection.villas, v.id))
  const places = Object.entries(collection.places)
  const extra = packages.filter((p) => isAddedPackage(p.id))
  const otherTerm = isOtherTerm(packages)
  if (!changed && !mark && !altered && !otherTerm && !added.length && !places.length && !extra.length && !Object.keys(lists).length) return dict
  const t = mapTexts(dict, (path, text) => {
    const now = changed?.[path] ?? (altered ? anyNumber[lang][path] : undefined) ?? (otherTerm ? anyTerm[lang][path] : undefined) ?? text
    return mark ? mark(path, now) : now
  })
  const own = (path: string, otherwise?: string) => {
    const now = changed?.[path] ?? otherwise
    return now !== undefined && mark ? mark(path, now) : now
  }
  arrange(t, lists, own)
  const about = added.map((v) => [v.id, own(`villas.about.${v.id}`, lang === 'tr' ? collection.villas[v.id].about : aboutFromFacts(v, lang))])
  return {
    ...t,
    destinations: { ...t.destinations, ...Object.fromEntries(places.map(([id, name]) => [id, own(`destinations.${id}`, name)])) },
    villas: { ...t.villas, about: { ...t.villas.about, ...Object.fromEntries(about) as Record<string, string> } },
    packages: { ...t.packages, tagline: { ...t.packages.tagline, ...Object.fromEntries(extra.map((p) => [p.id, own(`packages.tagline.${p.id}`)])) as Record<string, string> } },
  }
}
