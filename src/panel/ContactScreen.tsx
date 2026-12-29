import { useState } from 'react'
import { checkContact, phoneDisplay, type Contact, type ContactField } from '../data/contact'
import type { PanelApi } from './Panel'
import { SaveBar } from './SaveBar'

type TextField = Exclude<ContactField, 'address'>

const FIELDS: { key: TextField; label: string; hint?: string; type: string; mode: 'tel' | 'email' | 'text'; wrong: string }[] = [
  { key: 'phone', label: 'Telefon', type: 'tel', mode: 'tel', wrong: 'Numara eksik ya da fazla. Örnek: 0850 510 21 85' },
  { key: 'whatsapp', label: 'WhatsApp numarası', hint: 'Boş bırakırsanız yeşil WhatsApp düğmesi yerine Bilgi Talebi açılır.', type: 'tel', mode: 'tel', wrong: 'Numara eksik ya da fazla. Örnek: 0850 510 21 85' },
  { key: 'email', label: 'E-posta', hint: 'Sitede görünen adrestir. Bilgi formu yine info@bdprivatevillaclub.com adresine gelir.', type: 'email', mode: 'email', wrong: 'Bu bir e-posta adresi değil. Örnek: info@bdprivatevillaclub.com' },
  { key: 'instagram', label: 'Instagram kullanıcı adı', hint: 'Boş bırakırsanız sitede görünmez.', type: 'text', mode: 'text', wrong: 'Kullanıcı adında yalnızca harf, rakam, nokta ve alt çizgi olur. Örnek: bdprivatevillaclub' },
]

/** Saved numbers are shown the way people write them. */
const shown = (key: TextField, v: string) => ((key === 'phone' || key === 'whatsapp') && /^\d{10,}$/.test(v) ? phoneDisplay(v) : v)

export function ContactScreen({ api }: { api: PanelApi }) {
  const draft = api.draftOf('contact')
  /** Shown exactly as typed until the field is left. */
  const [typing, setTyping] = useState<{ key: TextField; text: string } | null>(null)
  const [left, setLeft] = useState<ContactField[]>([])
  const { value, wrong } = checkContact(draft)
  const isWrong = (k: ContactField) => wrong.includes(k) && left.includes(k)

  const set = (patch: Partial<Contact>) => api.edit('contact', { ...draft, ...patch })
  const leave = (k: ContactField) => {
    setLeft((l) => (l.includes(k) ? l : [...l, k]))
    // Tidy what was typed, e.g. "@name" or "0850…", once the field is done.
    if (k !== 'address' && !wrong.includes(k) && draft[k] !== value[k]) set({ [k]: value[k] })
  }
  const save = () => {
    if (wrong.length) {
      setLeft([...wrong])
      document.getElementById(`f-${wrong[0]}`)?.focus()
      return
    }
    void api.commit('contact', value, 'İletişim bilgileri kaydedildi. Sitede yenisi görünüyor.').then((ok) => {
      if (!ok) return
      setTyping(null)
      setLeft([])
    })
  }
  const describedBy = (k: ContactField, hint?: string) => [isWrong(k) && `e-${k}`, hint && `h-${k}`].filter(Boolean).join(' ') || undefined

  return (
    <>
      <h1>İletişim</h1>
      <form className="card fields" noValidate onSubmit={(e) => { e.preventDefault(); save() }}>
        {FIELDS.map((f) => (
          <div key={f.key} className="field">
            <label htmlFor={`f-${f.key}`}>{f.label}</label>
            <input
              id={`f-${f.key}`} type={f.type} inputMode={f.mode} autoComplete="off" autoCapitalize="none" spellCheck={false}
              value={typing?.key === f.key ? typing.text : shown(f.key, draft[f.key])}
              onChange={(e) => {
                setTyping({ key: f.key, text: e.target.value })
                set({ [f.key]: e.target.value })
              }}
              onBlur={() => {
                setTyping(null)
                leave(f.key)
              }}
              aria-invalid={isWrong(f.key)} aria-describedby={describedBy(f.key, f.hint)}
            />
            {isWrong(f.key) && <p className="field-error" id={`e-${f.key}`}>{f.wrong}</p>}
            {f.hint && <p className="hint" id={`h-${f.key}`}>{f.hint}</p>}
          </div>
        ))}
        <div className="field">
          <label htmlFor="f-address">Adres</label>
          <textarea
            id="f-address" rows={4} value={draft.address.join('\n')}
            onChange={(e) => set({ address: e.target.value.split('\n') })}
            onBlur={() => leave('address')}
            aria-invalid={isWrong('address')} aria-describedby={describedBy('address', 'x')}
          />
          {isWrong('address') && <p className="field-error" id="e-address">Adresi yazın: en çok 5 satır, satır başına en çok 120 harf.</p>}
          <p className="hint" id="h-address">Sitede de bu satırlarla görünür. KVKK sayfasındaki adres de değişir.</p>
        </div>
      </form>
      <SaveBar api={api} section="contact" onSave={save} />
    </>
  )
}
