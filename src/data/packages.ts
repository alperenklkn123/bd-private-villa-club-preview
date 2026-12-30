/**
 * Üyelik paketleri — müşterinin ilettiği model.
 * Ücretler sitede gösterilmez (müşterinin kararı); bu dosyada tutar alanı
 * bilerek yok. Arayüz "bizimle iletişime geçin" çağrısı gösterir.
 * Yönetim panelinden değiştirilen paketler bunların yerine geçer.
 */
export interface MembershipPackage {
  /** silver, gold, premium; panelden eklenenler paket-1, paket-2 … */
  id: string
  name: string
  weeksPerYear: number
  termYears: number
  /** Rezervasyon önceliği var. */
  priority: boolean
}

export const packages: MembershipPackage[] = [
  { id: 'silver', name: 'Silver', weeksPerYear: 1, termYears: 5, priority: false },
  { id: 'gold', name: 'Gold', weeksPerYear: 2, termYears: 5, priority: false },
  { id: 'premium', name: 'Premium', weeksPerYear: 3, termYears: 5, priority: true },
]

export const PACKAGE_LIMITS = { count: 4, weeks: 12, years: 20, name: 24 } as const
export const isAddedPackage = (id: string) => /^paket-[1-9]\d{0,2}$/.test(id)

/** Checks packages from the panel or the server; one wrong value refuses everything. */
export function parsePackages(v: unknown): MembershipPackage[] | null {
  if (!Array.isArray(v) || v.length < 1 || v.length > PACKAGE_LIMITS.count) return null
  const whole = (n: unknown, max: number): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max
  const result: MembershipPackage[] = []
  for (const p of v as (Partial<MembershipPackage> | null)[]) {
    if (typeof p !== 'object' || p === null || typeof p.id !== 'string' || typeof p.name !== 'string') return null
    const name = p.name.replace(/[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}]+/gu, ' ').trim()
    if (!packages.some((o) => o.id === p.id) && !isAddedPackage(p.id)) return null
    if (!name || name.length > PACKAGE_LIMITS.name || typeof p.priority !== 'boolean') return null
    if (!whole(p.weeksPerYear, PACKAGE_LIMITS.weeks) || !whole(p.termYears, PACKAGE_LIMITS.years)) return null
    if (result.some((r) => r.id === p.id)) return null
    result.push({ id: p.id, name, weeksPerYear: p.weeksPerYear, termYears: p.termYears, priority: p.priority })
  }
  return result
}

/** How a card looks; packages added in the panel take the plain one. */
export const lookOf = (id: string) => (isAddedPackage(id) ? 'silver' : id)

export function getPackage(id: string) {
  return packages.find((p) => p.id === id)!
}

/** Müşterinin belirttiği ödeme seçenekleri (tutarlar sitede gösterilmez). */
export type PaymentPlanId = 'upfront' | 'm24' | 'm36'
export const paymentPlans: PaymentPlanId[] = ['upfront', 'm24', 'm36']
