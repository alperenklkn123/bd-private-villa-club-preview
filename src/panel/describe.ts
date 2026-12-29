import { checkContact, contactDefaults, phoneDisplay, type Contact } from '../data/contact.ts'
import { emptyCollection, type Collection, type DraftBox } from '../data/collection.ts'
import { occupancy, type Occupancy, type Stay } from '../data/occupancy.ts'
import { clearRange } from '../data/stays.ts'
import { destinations, villaFacts, type AllVillaFacts, type VillaFacts } from '../data/villas.ts'
import { originals, type Texts } from '../i18n/texts.ts'
import { tr } from '../i18n/tr.ts'
import { formatDate } from '../dates.ts'

/** The sections the panel edits, with what the site shows before anything is saved. */
export interface Content {
  occupancy: Occupancy
  villas: AllVillaFacts
  contact: Contact
  texts: Texts
  collection: Collection
  /** The villa being added. */
  draft: DraftBox
}
export type Section = keyof Content
export const defaults: Content = { occupancy, villas: villaFacts, contact: contactDefaults, texts: {}, collection: emptyCollection, draft: { villa: null } }

/** Every place's name by its id. */
export const placeNames = (c: Collection): Record<string, string> => ({
  ...Object.fromEntries(destinations.map((d) => [d.id, tr.destinations[d.id as keyof typeof tr.destinations]])),
  ...c.places,
})

export const factLabels: Record<keyof VillaFacts, string> = {
  bedrooms: 'Yatak odası',
  bathrooms: 'Banyo',
  guestsMin: 'En az kişi',
  guestsMax: 'En çok kişi',
  privatePool: 'Özel havuz',
  heatedPool: 'Isıtmalı havuz',
  jacuzzi: 'Jakuzi',
  bbq: 'Barbekü',
  seaView: 'Deniz manzarası',
}

/** "5–12 Haziran 2027", "29 Mayıs – 5 Haziran 2027" */
export function stayLabel({ start, end }: Stay): string {
  const last = formatDate(end, 'tr')
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8))}–${last}`
  const year = start.slice(0, 4) === end.slice(0, 4) ? undefined : 'numeric'
  return `${formatDate(start, 'tr', { year })} – ${last}`
}

/** What of `a` is not in `b`. */
const without = (a: Stay[], b: Stay[]) => b.reduce(clearRange, a)

const shown = (v: number | boolean) => (typeof v === 'number' ? String(v) : v ? 'var' : 'yok')

const short = (text: string) => (text.length > 60 ? `${text.slice(0, 57).trimEnd()}…` : text)

const factChanges = (id: string, a: VillaFacts | undefined, b: VillaFacts) =>
  (Object.keys(factLabels) as (keyof VillaFacts)[])
    .filter((k) => a?.[k] !== b[k])
    .map((k) => `Villa ${id}: ${factLabels[k]} ${a ? `${shown(a[k])} yerine ` : ''}${shown(b[k])}`)

function collectionChanges(a: Collection, b: Collection): string[] {
  const added = Object.keys(b.villas).filter((id) => !a.villas[id])
  const both = Object.keys(b.villas).filter((id) => a.villas[id])
  return [
    ...added.map((id) => `Villa ${id} eklendi (${placeNames(b)[b.villas[id].place]})`),
    ...Object.keys(a.villas).filter((id) => !b.villas[id]).map((id) => `Villa ${id} siteden kalktı`),
    ...both.flatMap((id) => {
      const [x, y] = [a.villas[id], b.villas[id]]
      return [
        ...factChanges(id, x.facts, y.facts),
        ...(x.about !== y.about ? [`Villa ${id}: tanıtım yazısı değişti`] : []),
        ...(x.at?.lat !== y.at?.lat || x.at?.lng !== y.at?.lng ? [`Villa ${id}: haritadaki yeri değişti`] : []),
      ]
    }),
    ...Object.keys({ ...a.photos, ...b.photos })
      .filter((id) => !added.includes(id) && !(a.villas[id] && !b.villas[id]) && a.photos[id]?.join() !== b.photos[id]?.join())
      .map((id) => `Villa ${id}: fotoğraflar değişti`),
    ...b.hidden.filter((id) => !a.hidden.includes(id)).map((id) => `Villa ${id} gizlendi`),
    ...a.hidden.filter((id) => !b.hidden.includes(id)).map((id) => `Villa ${id} yeniden gösterildi`),
  ]
}

/** Says in plain sentences what a saved change did, for the history screen. */
export function describe<S extends Section>(section: S, before: Content[S], after: Content[S]): string[] {
  if (section === 'occupancy') {
    const [a, b] = [before as Occupancy, after as Occupancy]
    return Object.keys({ ...a, ...b }).flatMap((id) => {
      const say = (list: Stay[], what: string) => list.map((s) => `Villa ${id}: ${stayLabel(s)} ${what} yapıldı`)
      return [...say(without(b[id] ?? [], a[id] ?? []), 'dolu'), ...say(without(a[id] ?? [], b[id] ?? []), 'boş')]
    })
  }
  if (section === 'villas') {
    const [a, b] = [before as AllVillaFacts, after as AllVillaFacts]
    return Object.keys(b).flatMap((id) => factChanges(id, a[id], b[id]))
  }
  if (section === 'texts') {
    const [a, b] = [(before as Texts).tr ?? {}, (after as Texts).tr ?? {}]
    const now = (texts: Record<string, string>, path: string) => (texts[path] ?? originals.get(path) ?? '').trim()
    return [...originals.keys()]
      .filter((path) => now(a, path) !== now(b, path))
      .map((path) => `“${short(now(a, path))}” yerine “${short(now(b, path))}”`)
  }
  if (section === 'collection') return collectionChanges(before as Collection, after as Collection)
  if (section === 'draft') return []
  const [a, b] = [checkContact(before).value, checkContact(after).value]
  const phone = (d: string) => (d ? phoneDisplay(d) : 'boş')
  return [
    a.phone !== b.phone && `Telefon: ${phone(b.phone)}`,
    a.whatsapp !== b.whatsapp && `WhatsApp: ${phone(b.whatsapp)}`,
    a.email !== b.email && `E-posta: ${b.email}`,
    a.instagram !== b.instagram && `Instagram: ${b.instagram ? `@${b.instagram}` : 'boş'}`,
    a.address.join() !== b.address.join() && `Adres: ${b.address.join(', ')}`,
  ].filter((s) => s !== false)
}
