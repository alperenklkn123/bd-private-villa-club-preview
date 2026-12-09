import type { PackageId } from './packages'

/**
 * DEMO ÜYE VERİSİ — tamamen örnektir. Gerçek kişi, hesap veya rezervasyon değildir.
 *
 * Kurallar (müşteri koşulları netleşene kadar):
 * - Kalan hak yalnızca içinde bulunulan kullanım yılı için hesaplanır.
 *   Geçmiş yıllardan devreden hak varsayılmaz.
 * - Konaklama: seçilen giriş tarihinden itibaren 7 gece. Giriş günü sınırlanmaz.
 * - Talep modeli: talep "onay bekliyor" olarak oluşur; onaylanmış rezervasyon
 *   gibi sunulmaz.
 */
export const NIGHTS_PER_WEEK = 7

export const demoMember = {
  memberNo: 'DEMO-0001',
  packageId: 'gold' as PackageId,
  termStartYear: 2026,
  termEndYear: 2030,
  /** Paneldeki aktif kullanım yılı (örnek). */
  usageYear: 2027,
}

export type RequestStatus = 'pending' | 'confirmed' | 'alternative' | 'cancelled'

export interface StayRequest {
  id: string
  villaId: string
  checkIn: string
  nights: number
  adults: number
  children: number
  note: string
  status: RequestStatus
  createdAt: string
}

export const seedRequests: StayRequest[] = [
  {
    id: 'TLP-1001',
    villaId: '103',
    checkIn: '2027-06-12',
    nights: NIGHTS_PER_WEEK,
    adults: 4,
    children: 2,
    note: '',
    status: 'confirmed',
    createdAt: '2026-11-02',
  },
  {
    id: 'TLP-1002',
    villaId: '101',
    checkIn: '2027-08-04',
    nights: NIGHTS_PER_WEEK,
    adults: 2,
    children: 0,
    note: '',
    status: 'alternative',
    createdAt: '2026-11-20',
  },
]

/** Bu statüler yıllık haktan düşer (onaylanan) veya ayrılır (bekleyen). */
export function countsAgainstRights(s: RequestStatus) {
  return s === 'confirmed' || s === 'pending'
}

/** Bu statüler takvimde üyenin kendi tarihlerini bloklar. */
export function blocksCalendar(s: RequestStatus) {
  return s === 'confirmed' || s === 'pending'
}
