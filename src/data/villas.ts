/**
 * Villa verileri. Gerçek özellikler müşteri tarafından henüz iletilmedi.
 * `null` = bilgi bekleniyor; arayüz bunu açıkça "bilgi bekleniyor" diye gösterir.
 * Kapasite, yatak odası, banyo, havuz veya manzara için tahmin girmeyin.
 */
export interface Villa {
  id: string
  destinationId: string
  bedrooms: number | null
  bathrooms: number | null
  capacity: number | null
  privatePool: boolean | null
  seaView: boolean | null
}

export const villas: Villa[] = ['101', '102', '103', '104', '105'].map((id) => ({
  id,
  destinationId: 'kalkan',
  bedrooms: null,
  bathrooms: null,
  capacity: null,
  privatePool: null,
  seaView: null,
}))

export function getVilla(id: string) {
  return villas.find((v) => v.id === id)
}

/**
 * Destinasyonlar. Yalnızca `active: true` olanlar villa ve rezervasyon
 * akışlarında görünür. Diğerleri yalnızca "gelecek vizyonu" olarak sunulur.
 */
export interface Destination {
  id: string
  active: boolean
}

export const destinations: Destination[] = [
  { id: 'kalkan', active: true },
  { id: 'greece', active: false },
  { id: 'spain', active: false },
  { id: 'dubai', active: false },
]
