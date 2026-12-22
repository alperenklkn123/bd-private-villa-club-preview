/** Yarı açık aralık: çıkış günü boş görünür, aynı gün yeni misafir girebilir. */
export interface Stay {
  start: string
  end: string
}

/**
 * Her villanın dolu tarihleri, "YYYY-AA-GG" biçiminde. Repo herkese açık:
 * misafir adı ya da not yazılmaz.
 * Örnek: '101': [{ start: '2027-06-19', end: '2027-06-26' }]
 */
export const occupancy: Record<string, Stay[]> = {
  '101': [],
  '102': [],
  '103': [],
  '104': [],
  '105': [],
}
