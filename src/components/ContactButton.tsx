import { useEffect, useState } from 'react'
import { Link, usePath } from '../router'
import { useLang } from '../i18n/LangContext'
import { whatsappLink } from '../data/contact'
import { IconChat, IconWhatsApp } from './Icons'

/**
 * Floating contact button, bottom right. Opens WhatsApp once a number is set in
 * data/contact.ts; until then it leads to the inquiry form. It waits until the
 * visitor has scrolled a little, so the opening view stays clean.
 */
export function ContactButton() {
  const { t } = useLang()
  const path = usePath()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.35)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [path])

  if (path === '/bilgi-talebi' || path === '/uye' || path.startsWith('/uye/')) return null

  const wa = whatsappLink(t.ui.contact.prefill)
  const label = wa ? t.ui.contact.whatsapp : t.ui.contact.label
  const className = `contact-fab ${wa ? 'is-whatsapp' : ''} ${shown ? 'is-shown' : ''}`
  const inner = (
    <>
      <span className="contact-fab-icon">{wa ? <IconWhatsApp width={26} height={26} /> : <IconChat width={24} height={24} />}</span>
      <span className="contact-fab-label">{label}</span>
    </>
  )

  return wa ? (
    <a href={wa} target="_blank" rel="noopener noreferrer" className={className} aria-label={label} aria-hidden={!shown} tabIndex={shown ? 0 : -1}>
      {inner}
    </a>
  ) : (
    <Link to="/bilgi-talebi" className={className} aria-label={label} aria-hidden={!shown} tabIndex={shown ? 0 : -1}>
      {inner}
    </Link>
  )
}
