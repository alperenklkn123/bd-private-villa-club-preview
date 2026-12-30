import { isAltered } from '../data/collection.ts'
import { isAddedItem, itemOf, orderOf } from '../data/lists.ts'
import { toVillas } from '../data/villas.ts'
import { aboutFromFacts, anyNumber, anyTerm, isOtherTerm } from '../i18n/collectionTexts.ts'
import { de } from '../i18n/de.ts'
import { en } from '../i18n/en.ts'
import type { Lang } from '../i18n/lang.ts'
import { ru } from '../i18n/ru.ts'
import { collect, originals, tidy, type Texts } from '../i18n/texts.ts'
import type { Saved } from './api.ts'
import type { Content } from './describe.ts'

/**
 * The club writes Turkish; the other languages follow. A changed Turkish text loses its
 * old translations, and whatever has none is translated by itself (Panel.tsx).
 */
export const OTHERS = ['en', 'de', 'ru'] as const satisfies readonly Lang[]
const written: Record<Lang, Map<string, string>> = { tr: originals, en: collect(en), de: collect(de), ru: collect(ru) }

/** What decides which texts the site has. */
export type Around = Pick<Content, 'collection' | 'packages'>
export const aroundOf = (saved: Saved): Around => ({ collection: saved.collection.value, packages: saved.packages.value })

/** What the site shows at an address without a change of the club's own. */
export function standing({ collection: c, packages }: Around, lang: Lang, path: string): string {
  const [, kind, id] = /^(villas\.about|destinations)\.(.+)$/.exec(path) ?? []
  if (kind === 'destinations' && c.places[id]) return c.places[id]
  if (kind === 'villas.about' && c.villas[id]) {
    return lang === 'tr' ? c.villas[id].about : aboutFromFacts(toVillas({ [id]: c.villas[id].facts })[0], lang)
  }
  return (isAltered(c) ? anyNumber[lang][path] : undefined) ?? (isOtherTerm(packages) ? anyTerm[lang][path] : undefined) ?? written[lang].get(path) ?? ''
}

/** What was typed in a form, per language and address. */
export type Typed = Partial<Record<Lang, Record<string, string>>>

/**
 * The texts with what was typed. Where the Turkish changed, translations not typed here are
 * dropped so they are made again, or with `keep` stay exactly as they are.
 */
export function rewrite(saved: Texts, c: Around, paths: string[], typed: Typed, keep: boolean): Texts {
  const next: Texts = { tr: { ...saved.tr } }
  for (const lang of OTHERS) next[lang] = { ...saved[lang] }
  const put = (lang: Lang, path: string, text: string) => {
    // An item the club added has nothing to fall back to.
    if (text && (text !== standing(c, lang, path) || lang !== 'tr' || isAddedItem(path))) next[lang]![path] = text
    else delete next[lang]![path]
  }
  for (const path of paths) {
    const before = saved.tr?.[path] ?? standing(c, 'tr', path)
    const now = typed.tr?.[path] === undefined ? before : tidy(path, typed.tr[path])
    if (typed.tr?.[path] !== undefined) put('tr', path, now)
    const changed = now !== before
    for (const lang of OTHERS) {
      const own = typed[lang]?.[path]
      // Emptied: translate it again.
      if (own !== undefined) put(lang, path, tidy(path, own))
      else if (changed && keep) put(lang, path, saved[lang]?.[path] ?? standing(c, lang, path))
      else if (changed) delete next[lang]![path]
    }
  }
  return next
}

/** Turkish texts that some language has no translation of. */
export function untranslated({ texts, collection: c, lists }: Pick<Content, 'texts' | 'collection' | 'lists'>): Record<string, string> {
  const sources = {
    ...Object.fromEntries(Object.entries(c.places).map(([id, name]) => [`destinations.${id}`, name])),
    ...Object.fromEntries(Object.entries(c.villas).map(([id, v]) => [`villas.about.${id}`, v.about])),
    ...texts.tr,
  }
  return Object.fromEntries(Object.entries(sources).filter(([path]) => {
    const item = itemOf(path)
    // Taken off the site: no need for it now.
    if (item && !orderOf(lists, item.list).includes(item.key)) return false
    return OTHERS.some((lang) => texts[lang]?.[path] === undefined)
  }))
}

/** In parts the server takes at once (worker/translate.ts). */
export function parts(texts: Record<string, string>): Record<string, string>[] {
  const result: Record<string, string>[] = []
  let [count, length] = [0, 0]
  for (const [path, text] of Object.entries(texts)) {
    if (!result.length || count === 12 || length + text.length > 4_000) {
      result.push({});
      [count, length] = [0, 0]
    }
    result.at(-1)![path] = text
    count++
    length += text.length
  }
  return result
}

/** Fills in what is still missing, for texts whose Turkish is still the one that was translated. */
export function withTranslations(texts: Texts, from: Record<string, string>, current: Record<string, string>, found: Texts): Texts {
  const next: Texts = { ...texts }
  for (const lang of OTHERS) {
    const fresh = Object.entries(found[lang] ?? {}).filter(([path]) => texts[lang]?.[path] === undefined && current[path] === from[path])
    if (fresh.length) next[lang] = { ...texts[lang], ...Object.fromEntries(fresh) }
  }
  return next
}
