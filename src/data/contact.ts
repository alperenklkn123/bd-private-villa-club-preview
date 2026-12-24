/**
 * İLETİŞİM BİLGİLERİ — müşterinin 19 Aralık 2026'da dokümana yazdığı bilgiler.
 *
 * whatsapp: ülke koduyla, yalnızca rakam (ör. '905321234567').
 * Boş kaldığı sürece sağ alttaki düğme WhatsApp yerine bilgi formuna gider.
 * phones: sitede yalnızca 0850'li numara kullanılır (arama ve WhatsApp), 23 Aralık 2026 kararı.
 * email: Google Workspace kutusu (24 Aralık 2026); boşken sitede gösterilmez.
 * company: veri sorumlusu, yalnızca KVKK metninde yazılır (müşteri altbilgide istemiyor).
 */
export const contact = {
  company: 'SOTA Group Eğitim Danışmanlık İnşaat Ltd. Şti.',
  whatsapp: '908505102185',
  phones: [
    { display: '+90 850 510 21 85', tel: '+908505102185' },
  ],
  email: 'info@bdprivatevillaclub.com',
  instagram: 'bdprivatevillaclub',
  address: [
    'Ataköy 7-8-9-10. Kısım Mah., Çobançeşme E-5 Yan Yol Cad.',
    'Selenium Retro Aşçıoğlu A Blok No: 182',
    'Bakırköy / İstanbul',
  ],
}

export function whatsappLink(message: string) {
  if (!contact.whatsapp) return null
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`
}
