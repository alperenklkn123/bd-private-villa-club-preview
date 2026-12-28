import { useLang } from '../i18n/LangContext'
import { instagramLink, phoneDisplay, phoneLink, whatsappLink } from '../data/contact'
import { useContent } from '../lib/liveContent'
import { IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp } from './Icons'

/** Phone, WhatsApp, email, Instagram and office address. */
export function ContactDetails() {
  const { t } = useLang()
  const { contact } = useContent()
  const wa = whatsappLink(contact, t.ui.contact.prefill)
  return (
    <ul className="contact-list">
      <li>
        <IconPhone width={16} height={16} />
        <a href={phoneLink(contact.phone)}>{phoneDisplay(contact.phone)}</a>
      </li>
      {wa && (
        <li>
          <IconWhatsApp width={16} height={16} />
          <a href={wa} target="_blank" rel="noopener noreferrer">{t.ui.contact.whatsapp}</a>
        </li>
      )}
      {contact.email && (
        <li>
          <IconMail width={16} height={16} />
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
      )}
      {contact.instagram && (
        <li>
          <IconInstagram width={16} height={16} />
          <a href={instagramLink(contact.instagram)} target="_blank" rel="noopener noreferrer">
            @{contact.instagram}
          </a>
        </li>
      )}
      {contact.address.length > 0 && (
        <li>
          <IconPin width={16} height={16} />
          <address>
            <span className="contact-list-label">{t.ui.contact.office}</span>
            {contact.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
        </li>
      )}
    </ul>
  )
}
