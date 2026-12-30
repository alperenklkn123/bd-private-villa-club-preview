/**
 * Lists on the site the club can lengthen, shorten and put in another order in its panel.
 * Only the order is kept here: "3" is the fourth item of the text in src/i18n, "n1" one the
 * club added. The words of an added item live among the changed texts ("how.faq.n1.q").
 */
export const LISTS = {
  // The answer that is a list comes first: it lies inside the list of questions.
  'how.faq.9.a': { size: 5, max: 12, fields: [], name: 'Hizmet listesi', item: 'madde' },
  'how.faq': { size: 10, max: 30, fields: ['q', 'a'], name: 'Sık sorulan sorular', item: 'soru' },
  'how.steps': { size: 6, max: 9, fields: ['title', 'text'], name: 'Üyelik adımları', item: 'adım' },
  'how.about': { size: 3, max: 8, fields: [], name: 'Kulüp tanıtımı', item: 'paragraf' },
  'home.pillars': { size: 6, max: 12, fields: ['title', 'text'], name: 'Üyelik avantajları', item: 'avantaj' },
} as const satisfies Record<string, { size: number; max: number; fields: readonly string[]; name: string; item: string }>

export type ListId = keyof typeof LISTS
export type Lists = Partial<Record<ListId, string[]>>
export const LIST_IDS = Object.keys(LISTS) as ListId[]

const ADDED = /^n[1-9]\d{0,2}$/

export const orderOf = (lists: Lists, id: ListId): string[] => lists[id] ?? Array.from({ length: LISTS[id].size }, (_, i) => String(i))

/** Which item of which list a text belongs to. */
export function itemOf(path: string): { list: ListId; key: string; field: string } | null {
  for (const list of LIST_IDS) {
    if (!path.startsWith(`${list}.`)) continue
    const [key, field = '', ...rest] = path.slice(list.length + 1).split('.')
    const known = ADDED.test(key) || (/^\d+$/.test(key) && Number(key) < LISTS[list].size)
    if (known && rest.length === 0 && (LISTS[list].fields as readonly string[]).concat(LISTS[list].fields.length ? [] : ['']).includes(field)) return { list, key, field }
  }
  return null
}
export const isAddedItem = (path: string) => ADDED.test(itemOf(path)?.key ?? '')

export const pathOf = (list: ListId, key: string, field = '') => `${list}.${key}${field && `.${field}`}`

/** A key no item has had, so an old text never comes back in a new item. */
export function freeKey(list: ListId, lists: Lists, used: string[]): string {
  const taken = new Set([...orderOf(lists, list), ...used.map((p) => itemOf(p)).filter((i) => i?.list === list).map((i) => i!.key)])
  let n = 1
  while (taken.has(`n${n}`)) n++
  return `n${n}`
}

export function parseLists(v: unknown): Lists | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const result: Lists = {}
  for (const [id, order] of Object.entries(v)) {
    if (!Object.hasOwn(LISTS, id) || !Array.isArray(order)) return null
    const { size, max } = LISTS[id as ListId]
    const fine = order.every((k) => typeof k === 'string' && (ADDED.test(k) || (/^(0|[1-9]\d?)$/.test(k) && Number(k) < size)))
    if (!fine || order.length < 1 || order.length > max || new Set(order).size !== order.length) return null
    result[id as ListId] = order as string[]
  }
  return result
}
