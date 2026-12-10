/**
 * İLETİŞİM BİLGİLERİ — müşteri verdiğinde buraya yazılır.
 *
 * whatsapp: ülke koduyla, yalnızca rakam (ör. '905321234567').
 * Boş kaldığı sürece sağ alttaki düğme WhatsApp yerine bilgi formuna gider.
 */
export const contact = {
  whatsapp: '',
}

export function whatsappLink(message: string) {
  if (!contact.whatsapp) return null
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`
}
