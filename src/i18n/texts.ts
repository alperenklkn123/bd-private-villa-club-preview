import { isLang, type Lang } from './lang.ts'
import type { Collection } from '../data/collection.ts'
import type { Villa } from '../data/villas.ts'
import { aboutFromFacts, anyNumber } from './collectionTexts.ts'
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

function collect(dict: unknown): Map<string, string> {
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
      if (!originals.has(path)) continue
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
}

/** A dictionary with the club's own changes, villas and places in it. */
export function dress(dict: Dict, lang: Lang, { collection, altered, villas, texts }: Site, mark?: (path: string, text: string) => string): Dict {
  const changed = texts[lang]
  const added = villas.filter((v) => Object.hasOwn(collection.villas, v.id))
  if (!changed && !mark && !altered && !added.length) return dict
  const t = mapTexts(dict, (path, text) => {
    const now = changed?.[path] ?? (altered ? anyNumber[lang][path] : undefined) ?? text
    return mark ? mark(path, now) : now
  })
  if (!added.length) return t
  const about = added.map((v) => [v.id, lang === 'tr' ? collection.villas[v.id].about : aboutFromFacts(v, lang)])
  return {
    ...t,
    destinations: { ...t.destinations, ...collection.places },
    villas: { ...t.villas, about: { ...t.villas.about, ...Object.fromEntries(about) as Record<string, string> } },
  }
}
