/**
 * Üyelik paketleri — müşterinin ilettiği model.
 * Ücretler sitede gösterilmez (müşterinin kararı); bu dosyada tutar alanı
 * bilerek yok. Arayüz "bizimle iletişime geçin" çağrısı gösterir.
 */
export type PackageId = 'silver' | 'gold' | 'premium'

export interface MembershipPackage {
  id: PackageId
  name: string
  weeksPerYear: number
  termYears: number
}

export const packages: MembershipPackage[] = [
  { id: 'silver', name: 'Silver', weeksPerYear: 1, termYears: 5 },
  { id: 'gold', name: 'Gold', weeksPerYear: 2, termYears: 5 },
  { id: 'premium', name: 'Premium', weeksPerYear: 3, termYears: 5 },
]

export function getPackage(id: PackageId) {
  return packages.find((p) => p.id === id)!
}

/** Müşterinin belirttiği ödeme seçenekleri (tutarlar sitede gösterilmez). */
export type PaymentPlanId = 'upfront' | 'm24' | 'm36'
export const paymentPlans: PaymentPlanId[] = ['upfront', 'm24', 'm36']
