/**
 * Villa verileri — müşterinin 19 Aralık 2026'da dokümana yazdığı bilgiler.
 * layout: oda planı (1+1, 3+1 …); bedrooms bundan gelir.
 * capacity: kişi aralığı, ör. '2–4'.
 */
export interface Villa {
  id: string
  destinationId: string
  layout: string
  bedrooms: number | null
  bathrooms: number | null
  capacity: string | null
  privatePool: boolean | null
  heatedPool: boolean | null
  jacuzzi: boolean | null
  bbq: boolean | null
  seaView: boolean | null
}

const allAmenities = { privatePool: true, heatedPool: true, jacuzzi: true, bbq: true, seaView: true }

export const villas: Villa[] = [
  { id: '101', destinationId: 'kalkan', layout: '1+1', bedrooms: 1, bathrooms: 1, capacity: '2–4', ...allAmenities },
  { id: '102', destinationId: 'kalkan', layout: '3+1', bedrooms: 3, bathrooms: 3, capacity: '6–8', ...allAmenities },
  { id: '103', destinationId: 'kalkan', layout: '2+1', bedrooms: 2, bathrooms: 3, capacity: '4–6', ...allAmenities },
  { id: '104', destinationId: 'kalkan', layout: '3+1', bedrooms: 3, bathrooms: 3, capacity: '8–10', ...allAmenities },
  { id: '105', destinationId: 'kalkan', layout: '3+1', bedrooms: 3, bathrooms: 3, capacity: '6–8', ...allAmenities },
]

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
  /** Bu destinasyondaki villaların harita konumu; yoksa villa sayfasında harita çıkmaz. */
  location?: { lat: number; lng: number }
}

export const destinations: Destination[] = [
  { id: 'kalkan', active: true, location: { lat: 36.247879, lng: 29.3352833 } },
  { id: 'greece', active: false },
  { id: 'spain', active: false },
  { id: 'thailand', active: false },
  { id: 'bali', active: false },
  { id: 'zanzibar', active: false },
  { id: 'dubai', active: false },
]
