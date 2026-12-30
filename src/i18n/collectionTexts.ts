import type { Villa } from '../data/villas.ts'
import type { Lang } from './lang.ts'

/**
 * Texts that name "five villas, 101 to 105". Once the club adds or hides a villa they
 * would be wrong in every language, so these take their place by themselves.
 */
export const anyNumber: Record<Lang, Record<string, string>> = {
  tr: {
    'home.heroRange': 'Özel villalar',
    'home.villasTitle': 'Kulübün özel villaları',
    'home.villasText': 'Koleksiyondaki bütün villalar yalnızca kulüp üyelerine ayrılmıştır.',
    'villas.groups.kalkan.lead': 'Tek bir kulüp. Kalkan’daki bütün villalar yalnızca üyelere ayrılmış.',
  },
  en: {
    'home.heroRange': 'Private villas',
    'home.villasTitle': 'The club’s private villas',
    'home.villasText': 'Every villa in the collection is reserved for club members.',
    'villas.groups.kalkan.lead': 'One club. Every villa in Kalkan is reserved for members.',
  },
  de: {
    'home.heroRange': 'Private Villen',
    'home.villasTitle': 'Die privaten Villen des Clubs',
    'home.villasText': 'Alle Villen der Kollektion sind ausschließlich Clubmitgliedern vorbehalten.',
    'villas.groups.kalkan.lead': 'Ein Club. Alle Villen in Kalkan sind ausschließlich Mitgliedern vorbehalten.',
  },
  ru: {
    'home.heroRange': 'Частные виллы',
    'home.villasTitle': 'Частные виллы клуба',
    'home.villasText': 'Все виллы коллекции предназначены только для членов клуба.',
    'villas.groups.kalkan.lead': 'Один клуб. Все виллы в Калкане — только для членов клуба.',
  },
}

/** The same for "over five years", once a package runs for another number of years. */
export const anyTerm: Record<Lang, Record<string, string>> = {
  tr: { 'packages.totalLabel': 'Üyelik boyunca toplam', 'packages.rows.total': 'Üyelik boyunca toplam' },
  en: { 'packages.totalLabel': 'Total over the membership', 'packages.rows.total': 'Total over the membership' },
  de: { 'packages.totalLabel': 'Gesamt über die Mitgliedschaft', 'packages.rows.total': 'Gesamt über die Mitgliedschaft' },
  ru: { 'packages.totalLabel': 'Всего за срок членства', 'packages.rows.total': 'Всего за срок членства' },
}
export const isOtherTerm = (packages: { termYears: number }[]) => packages.some((p) => p.termYears !== 5)

const TR_FEATURES = [
  ['privatePool', 'özel havuz'], ['heatedPool', 'ısıtmalı havuz'], ['jacuzzi', 'jakuzi'], ['bbq', 'barbekü alanı'], ['seaView', 'deniz manzarası'],
] as const

/** What the facts alone say about a villa. Turkish: a start for the club's own text; the others: shown until there is a translation. */
export function aboutFromFacts(v: Pick<Villa, 'id' | 'layout' | 'bathrooms' | 'capacity'> & Partial<Villa>, lang: Lang): string {
  const { id, layout, bathrooms, capacity } = v
  switch (lang) {
    case 'tr': {
      // A heated private pool is one pool, not two.
      const has = TR_FEATURES.filter(([k]) => v[k] && !(k === 'privatePool' && v.heatedPool))
        .map(([k, name]) => (k === 'heatedPool' && v.privatePool ? 'ısıtmalı özel havuz' : name))
      const list = has.length > 1 ? `${has.slice(0, -1).join(', ')} ve ${has.at(-1)}` : has[0]
      return `Villa ${id}, ${layout} planı, ${bathrooms} banyosu ve ${capacity} kişilik kapasitesiyle kulüp üyelerini ağırlıyor.${list ? ` Villada ${list} var.` : ''}`
    }
    case 'en':
      return `Villa ${id} has a ${layout} layout with ${bathrooms} ${bathrooms === 1 ? 'bathroom' : 'bathrooms'} and room for ${capacity} guests.`
    case 'de':
      return `Villa ${id} hat den Grundriss ${layout}, ${bathrooms} Badezimmer und bietet Platz für ${capacity} Personen.`
    case 'ru':
      return `Вилла ${id}: планировка ${layout}, ванных комнат — ${bathrooms}, гостей — ${capacity}.`
  }
}
