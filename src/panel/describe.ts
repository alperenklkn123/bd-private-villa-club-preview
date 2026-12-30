import { checkContact, contactDefaults, phoneDisplay, type Contact } from '../data/contact.ts'
import { emptyCollection, isSoon, type Collection, type DraftBox } from '../data/collection.ts'
import { LISTS, LIST_IDS, orderOf, type Lists } from '../data/lists.ts'
import { packages, type MembershipPackage } from '../data/packages.ts'
import { SLOTS, type Pictures } from '../data/pictures.ts'
import { occupancy, type Occupancy, type Stay } from '../data/occupancy.ts'
import { clearRange } from '../data/stays.ts'
import { destinations, villaFacts, type AllVillaFacts, type VillaFacts } from '../data/villas.ts'
import { LANGS } from '../i18n/lang.ts'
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
  lists: Lists
  packages: MembershipPackage[]
  pictures: Pictures
  /** The villa being added. */
  draft: DraftBox
}
export type Section = keyof Content
export const defaults: Content = { occupancy, villas: villaFacts, contact: contactDefaults, texts: {}, collection: emptyCollection, lists: {}, packages, pictures: {}, draft: { villa: null } }

/** Every place's name by its id, as the club calls it now. */
export function placeNames(c: Collection, texts: Texts = {}): Record<string, string> {
  const names = { ...Object.fromEntries(destinations.map((d) => [d.id, tr.destinations[d.id as keyof typeof tr.destinations]])), ...c.places }
  return Object.fromEntries(Object.entries(names).map(([id, name]) => [id, texts.tr?.[`destinations.${id}`] ?? name]))
}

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

export const TURKISH_NAMES: Record<string, string> = { tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', ru: 'Rusça' }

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
    ...Object.keys({ ...a.spots, ...b.spots }).filter((id) => a.spots[id]?.lat !== b.spots[id]?.lat || a.spots[id]?.lng !== b.spots[id]?.lng).map((id) => `Villa ${id}: haritadaki yeri değişti`),
    ...Object.keys({ ...a.soon, ...b.soon }).filter((id) => a.soon[id] !== b.soon[id]).map((id) => `${placeNames(b)[id] ?? placeNames(a)[id]}: planlanan bölgelerde ${isSoon(b, id) ? 'görünüyor' : 'görünmüyor'}`),
  ]
}

function listChanges(a: Lists, b: Lists): string[] {
  return LIST_IDS.flatMap((id) => {
    const [x, y] = [orderOf(a, id), orderOf(b, id)]
    const { name, item } = LISTS[id]
    const [added, gone] = [y.filter((k) => !x.includes(k)).length, x.filter((k) => !y.includes(k)).length]
    const stayed = x.filter((k) => y.includes(k)).join() !== y.filter((k) => x.includes(k)).join()
    return [
      ...(added ? [`${name}: ${added} ${item} eklendi`] : []),
      ...(gone ? [`${name}: ${gone} ${item} kaldırıldı`] : []),
      ...(stayed ? [`${name}: sıra değişti`] : []),
    ]
  })
}

function packageChanges(a: MembershipPackage[], b: MembershipPackage[]): string[] {
  const both = b.flatMap((p) => a.filter((o) => o.id === p.id).map((o) => [o, p] as const))
  return [
    ...b.filter((p) => !a.some((o) => o.id === p.id)).map((p) => `${p.name} paketi eklendi (her yıl ${p.weeksPerYear} hafta)`),
    ...a.filter((p) => !b.some((o) => o.id === p.id)).map((p) => `${p.name} paketi kaldırıldı`),
    ...both.flatMap(([o, p]) => [
      ...(o.name !== p.name ? [`${o.name} paketinin yeni adı: ${p.name}`] : []),
      ...(o.weeksPerYear !== p.weeksPerYear ? [`${p.name}: her yıl ${o.weeksPerYear} yerine ${p.weeksPerYear} hafta`] : []),
      ...(o.termYears !== p.termYears ? [`${p.name}: ${o.termYears} yerine ${p.termYears} yıl`] : []),
      ...(o.priority !== p.priority ? [`${p.name}: rezervasyon önceliği ${p.priority ? 'var' : 'yok'}`] : []),
    ]),
    ...(both.map(([, p]) => p.id).join() !== a.filter((p) => b.some((o) => o.id === p.id)).map((p) => p.id).join() ? ['Paketlerin sırası değişti'] : []),
  ]
}

export const slotName = (slot: string, names: Record<string, string>) => SLOTS[slot] ?? `Ana sayfadaki ${names[slot.slice('place.'.length)] ?? 'bölge'} fotoğrafı`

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
    const others = LANGS.filter((l) => l.lang !== 'tr').flatMap(({ lang, name }) => {
      const [x, y] = [(before as Texts)[lang] ?? {}, (after as Texts)[lang] ?? {}]
      return Object.keys(y).some((path) => x[path] !== y[path]) ? [TURKISH_NAMES[lang] ?? name] : []
    })
    return [...[...new Set([...originals.keys(), ...Object.keys(a), ...Object.keys(b)])]
      .filter((path) => now(a, path) !== now(b, path))
      .map((path) => {
        const [x, y] = [now(a, path), now(b, path)]
        if (!x) return `Yeni yazı: “${short(y)}”`
        return y ? `“${short(x)}” yerine “${short(y)}”` : `“${short(x)}” kaldırıldı`
      }), ...(others.length ? [`Çevirisi güncellendi: ${others.join(', ')}`] : [])]
  }
  if (section === 'collection') return collectionChanges(before as Collection, after as Collection)
  if (section === 'lists') return listChanges(before as Lists, after as Lists)
  if (section === 'packages') return packageChanges(before as MembershipPackage[], after as MembershipPackage[])
  if (section === 'pictures') {
    const [a, b] = [before as Pictures, after as Pictures]
    return Object.keys({ ...a, ...b })
      .filter((slot) => JSON.stringify(a[slot]) !== JSON.stringify(b[slot]))
      .map((slot) => `${slotName(slot, placeNames(emptyCollection))}: ${b[slot] ? (a[slot]?.photo === b[slot].photo ? 'görünen kısım değişti' : b[slot].video ? 'yeni video' : 'yeni fotoğraf') : 'ilk haline döndü'}`)
  }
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

/** Texts that belong together on the page are changed together. */
export const TOGETHER: Record<string, string> = {
  title: 'Başlık', lead: 'Başlık', q: 'Soru', value: 'Üst satır', label: 'Alt satır',
  before: 'Baş tarafı', accent: 'Altın renkli kısım', link: 'Bağlantı', after: 'Sonu', text: 'Yazı', a: 'Cevap',
}

/** Sentences that repeat what the packages are; they are ordinary texts and don't follow by themselves. */
export function mentions(texts: Record<string, string>): string[] {
  const names = packages.map((p) => p.name.toLocaleLowerCase('tr'))
  return [...originals.keys()].filter((path) => {
    if (!/^(meta|home|packages|how|villas|inquiry)\./.test(path) || path.startsWith('packages.tagline.')) return false
    const text = (texts[path] ?? originals.get(path) ?? '').toLocaleLowerCase('tr')
    return names.some((n) => text.includes(n)) || /(\d|iki|üç|dört|beş|altı)\s+(\S+\s)?(yıl|hafta|gece|paket)|bir\s+(hafta|paket)/.test(text)
  })
}
