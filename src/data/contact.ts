/**
 * İLETİŞİM BİLGİLERİ — müşterinin 19 Aralık 2026'da dokümana yazdığı bilgiler.
 * Yönetim panelinden değiştirilenler bunların yerine geçer.
 *
 * phone, whatsapp: ülke koduyla, yalnızca rakam (ör. '905321234567').
 * whatsapp boş kalırsa sağ alttaki düğme WhatsApp yerine bilgi formuna gider.
 * phone: sitede yalnızca 0850'li numara kullanılır (arama ve WhatsApp), 23 Aralık 2026 kararı.
 * email: Google Workspace kutusu (24 Aralık 2026).
 */
export interface Contact {
  phone: string
  whatsapp: string
  email: string
  instagram: string
  address: string[]
}

export const contactDefaults: Contact = {
  phone: '908505102185',
  whatsapp: '908505102185',
  email: 'info@bdprivatevillaclub.com',
  instagram: 'bdprivatevillaclub',
  address: [
    'Ataköy 7-8-9-10. Kısım Mah., Çobançeşme E-5 Yan Yol Cad.',
    'Selenium Retro Aşçıoğlu A Blok No: 182',
    'Bakırköy / İstanbul',
  ],
}

/** Veri sorumlusu, yalnızca KVKK metninde yazılır (müşteri altbilgide istemiyor). Panelden değişmez. */
export const COMPANY = 'SOTA Group Eğitim Danışmanlık İnşaat Ltd. Şti.'

/** "905321234567" → "+90 532 123 45 67" */
export function phoneDisplay(digits: string) {
  const tr = /^90(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(digits)
  return tr ? `+90 ${tr.slice(1).join(' ')}` : `+${digits}`
}

export const phoneLink = (digits: string) => `tel:+${digits}`
export const instagramLink = (name: string) => `https://www.instagram.com/${name}/`

export function whatsappLink({ whatsapp }: Contact, message: string) {
  if (!whatsapp) return null
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`
}

/** However a number is typed ("0850 510 21 85"), its digits with the country code; null if it can't be one. */
function phoneDigits(typed: string): string | null {
  if (/[^\d\s()+./-]/.test(typed)) return null
  let d = typed.replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  else if (!typed.trim().startsWith('+')) {
    if (/^0\d{10}$/.test(d)) d = `9${d}`
    else if (/^[2-9]\d{9}$/.test(d)) d = `90${d}`
  }
  if (d.startsWith('90')) return /^90[2-9]\d{9}$/.test(d) ? d : null
  return /^[1-9]\d{7,14}$/.test(d) ? d : null
}

/** The account name, also from "@name" or a pasted profile link. */
function instagramName(typed: string): string | null {
  const name = typed.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '')
  return /^[a-z0-9._]{1,30}$/i.test(name) ? name.toLowerCase() : null
}

export type ContactField = keyof Contact

/** Tidies what was typed and names the fields that can't be right. */
export function checkContact(v: unknown): { value: Contact; wrong: ContactField[] } {
  const given = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>
  const text = (k: ContactField) => (typeof given[k] === 'string' ? given[k].trim() : '')
  const wrong: ContactField[] = []
  const take = (k: ContactField, checked: string | null) => {
    if (checked === null) wrong.push(k)
    return checked ?? ''
  }
  const lines = Array.isArray(given.address) && given.address.every((l) => typeof l === 'string')
    ? (given.address as string[]).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
    : []
  if (!lines.length || lines.length > 5 || lines.some((l) => l.length > 120)) wrong.push('address')
  const email = text('email')
  const value: Contact = {
    phone: take('phone', phoneDigits(text('phone'))),
    whatsapp: text('whatsapp') ? take('whatsapp', phoneDigits(text('whatsapp'))) : '',
    email: take('email', email.length <= 200 && /^[^\s@<>",;?&]+@[^\s@<>",;?&]+\.[a-z]{2,}$/i.test(email) ? email.toLowerCase() : null),
    instagram: text('instagram') ? take('instagram', instagramName(text('instagram'))) : '',
    address: lines,
  }
  return { value, wrong }
}

export function parseContact(v: unknown): Contact | null {
  const { value, wrong } = checkContact(v)
  return wrong.length ? null : value
}
