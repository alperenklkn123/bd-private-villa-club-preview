/** Photos of the pages themselves that the club replaced in its panel (villas have their own, see collection.ts). */

export interface Picture {
  /** An uploaded photo; behind a video, what is seen before it plays. */
  photo: string
  /** An uploaded video, only for the opening of the home page. */
  video?: string
  /** What stays in view when a phone cuts off the sides, 0 to 100. */
  x: number
}
export type Pictures = Record<string, Picture>

export const VIDEO_SLOT = 'home.hero'
/** Where a photo can be replaced, besides "place.<id>" for each place in the home page's changing photos. */
export const SLOTS: Record<string, string> = {
  'home.hero': 'Ana sayfa açılışı',
  'home.view': 'Ana sayfa, “Kalkan’dan başlayan bir kulüp”',
  'page.villalar': 'Villalarımız sayfasının üstü',
  'page.paketler': 'Üyelik paketleri sayfasının üstü',
  'page.nasil-calisir': 'Nasıl çalışır sayfasının üstü',
  'page.bilgi-talebi': 'Bilgi talebi sayfasının üstü',
}

const isSlot = (id: string) => Object.hasOwn(SLOTS, id) || /^place\.([a-z]{2,20}|yer-\d{1,3})$/.test(id)
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v)

export function parsePictures(v: unknown): Pictures | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v) || Object.keys(v).length > 100) return null
  const result: Pictures = {}
  for (const [slot, given] of Object.entries(v as Record<string, Partial<Picture> | null>)) {
    if (!isSlot(slot) || typeof given !== 'object' || given === null || !isId(given.photo)) return null
    if (typeof given.x !== 'number' || !(given.x >= 0 && given.x <= 100)) return null
    if (given.video !== undefined && (slot !== VIDEO_SLOT || !isId(given.video))) return null
    result[slot] = { photo: given.photo, x: Math.round(given.x), ...(given.video ? { video: given.video } : {}) }
  }
  return result
}
