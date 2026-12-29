import { useLayoutEffect, useRef, useState } from 'react'
import { isAltered } from '../data/collection'
import { anyNumber } from '../i18n/collectionTexts'
import { originals, tidy } from '../i18n/texts'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'

/** Texts that belong together on the page are changed together. */
const TOGETHER: Record<string, string> = {
  title: 'Başlık', lead: 'Başlık', q: 'Soru', value: 'Üst satır', label: 'Alt satır',
  before: 'Baş tarafı', accent: 'Altın renkli kısım', link: 'Bağlantı', after: 'Sonu', text: 'Yazı', a: 'Cevap',
}

function groupOf(path: string): { path: string; label: string }[] {
  const at = path.slice(0, path.lastIndexOf('.') + 1)
  const family = [...originals.keys()].filter((p) => p.startsWith(at) && !p.slice(at.length).includes('.'))
  const names = family.map((p) => p.slice(at.length))
  if (family.length < 2 || !names.every((n) => Object.hasOwn(TOGETHER, n))) return [{ path, label: 'Yazı' }]
  return family
    .filter((p) => originals.get(p) || p === path)
    .map((p, i) => ({ path: p, label: names[i] === 'label' && names.includes('text') ? 'Başlık' : TOGETHER[p.slice(at.length)] }))
}

export function TextSheet({ api, path, onClose }: { api: PanelApi; path: string; onClose: () => void }) {
  const all = api.draftOf('texts')
  const fields = groupOf(path)
  const altered = isAltered(api.saved.collection.value)
  /** What the site shows without a change of the club's own. */
  const standing = (p: string) => (altered ? anyNumber.tr[p] : undefined) ?? originals.get(p) ?? ''
  const now = (p: string) => all.tr?.[p] ?? standing(p)
  const [typed, setTyped] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.path, now(f.path).trim()])))
  const empty = fields.filter((f) => !typed[f.path].trim())
  const changed = fields.some((f) => now(f.path) !== standing(f.path))

  const set = (p: string, text: string) => {
    setTyped((t) => ({ ...t, [p]: text }))
    const clean = tidy(p, text)
    const tr = { ...all.tr }
    if (!clean || clean === standing(p)) delete tr[p]
    else tr[p] = clean
    api.edit('texts', { ...all, tr })
  }
  const save = async () => empty.length === 0 && api.commit('texts', all, 'Yazı kaydedildi.')
  const reset = () => {
    const tr = { ...all.tr }
    for (const f of fields) delete tr[f.path]
    api.edit('texts', { ...all, tr })
    setTyped(Object.fromEntries(fields.map((f) => [f.path, standing(f.path).trim()])))
  }

  return (
    <Sheet title="Yazıyı değiştir" api={api} section="texts" onSave={save} onClose={onClose}>
      <div className="fields">
        {fields.map((f) => (
          <div key={f.path} className="field">
            <label htmlFor={f.path} className={fields.length === 1 ? 'sr-only' : undefined}>{f.label}</label>
            <Growing id={f.path} value={typed[f.path]} invalid={empty.includes(f)} onChange={(v) => set(f.path, v)} />
            {empty.includes(f) && <p className="field-error">Burası boş kalamaz.</p>}
          </div>
        ))}
        <p className="hint">Türkçe yazı değişir. Diğer diller şimdilik olduğu gibi kalır.</p>
        {changed && <button type="button" className="text-btn" onClick={reset}>İlk yazıya dön</button>}
      </div>
    </Sheet>
  )
}

export function Growing({ id, value, invalid, max = 3000, onChange }: { id: string; value: string; invalid: boolean; max?: number; onChange: (v: string) => void }) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    if (!box.current) return
    box.current.style.height = 'auto'
    box.current.style.height = `${box.current.scrollHeight + 2}px`
  }, [value])
  return <textarea ref={box} id={id} rows={1} maxLength={max} value={value} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} />
}
