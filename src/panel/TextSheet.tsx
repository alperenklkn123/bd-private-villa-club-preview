import { useState } from 'react'
import { isAddedItem, itemOf, LISTS, pathOf, type ListId } from '../data/lists'
import type { Lang } from '../i18n/lang'
import { originals, tidy } from '../i18n/texts'
import { TOGETHER } from './describe'
import { Growing } from './Growing'
import { OtherLanguages } from './OtherLanguages'
import { aroundOf, OTHERS, rewrite, standing, type Typed } from './languages'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'

function groupOf(path: string): { path: string; label: string }[] {
  const item = itemOf(path)
  if (item && isAddedItem(path)) {
    const { fields } = LISTS[item.list]
    return fields.length ? fields.map((f) => ({ path: pathOf(item.list, item.key, f), label: TOGETHER[f] })) : [{ path, label: 'Yazı' }]
  }
  const at = path.slice(0, path.lastIndexOf('.') + 1)
  const family = [...originals.keys()].filter((p) => p.startsWith(at) && !p.slice(at.length).includes('.'))
  const names = family.map((p) => p.slice(at.length))
  if (family.length < 2 || !names.every((n) => Object.hasOwn(TOGETHER, n))) return [{ path, label: 'Yazı' }]
  return family
    .filter((p) => originals.get(p) || p === path)
    .map((p, i) => ({ path: p, label: names[i] === 'label' && names.includes('text') ? 'Başlık' : TOGETHER[p.slice(at.length)] }))
}

interface Props {
  api: PanelApi
  path: string
  onClose: () => void
  /** To add to the list this text is in, or put it in another order. */
  onList: (list: ListId) => void
}

export function TextSheet({ api, path, onClose, onList }: Props) {
  const fields = groupOf(path)
  const paths = fields.map((f) => f.path)
  const saved = api.saved.texts.value
  const c = aroundOf(api.saved)
  const now = (p: string) => (saved.tr?.[p] ?? standing(c, 'tr', p)).trim()
  const [typed, setTyped] = useState<Typed>({})
  const [keep, setKeep] = useState(false)
  const tr = (p: string) => typed.tr?.[p] ?? now(p)
  const empty = paths.filter((p) => !tr(p).trim())
  const changed = paths.some((p) => tidy(p, tr(p)).trim() !== now(p))
  const item = itemOf(path)
  // Something the club added has only translations until its Turkish is changed.
  const own = paths.some((p) => saved.tr?.[p] !== undefined || (originals.has(p) && OTHERS.some((l) => saved[l]?.[p] !== undefined)))

  const update = (next: Typed, kept: boolean) => {
    setTyped(next)
    setKeep(kept)
    api.edit('texts', rewrite(saved, c, paths, next, kept))
  }
  const set = (lang: Lang, p: string, text: string) => update({ ...typed, [lang]: { ...typed[lang], [p]: text } }, keep)
  const toFirst = async () => {
    const without = (texts: Record<string, string> = {}) => Object.fromEntries(Object.entries(texts).filter(([p]) => !paths.includes(p)))
    const next = Object.fromEntries(Object.entries(saved).map(([lang, texts]) => [lang, without(texts)]))
    if (await api.commit('texts', next, 'İlk yazıya dönüldü.')) onClose()
  }

  return (
    <Sheet title="Yazıyı değiştir" api={api} section="texts" blocked={empty.length > 0} onSave={() => api.commit('texts', api.draftOf('texts'), 'Yazı kaydedildi.')} onClose={onClose}>
      <div className="fields">
        {fields.map((f) => (
          <div key={f.path} className="field">
            <label htmlFor={f.path} className={fields.length === 1 ? 'sr-only' : undefined}>{f.label}</label>
            <Growing id={f.path} value={tr(f.path)} invalid={empty.includes(f.path)} onChange={(v) => set('tr', f.path, v)} />
            {empty.includes(f.path) && <p className="field-error">Burası boş kalamaz.</p>}
          </div>
        ))}
        <OtherLanguages api={api} fields={fields} typed={typed} set={set} changed={changed} keep={keep} setKeep={(k) => update(typed, k)} />
        {(item || (own && !isAddedItem(path))) && (
          <div className="sheet-more">
            {item && <button type="button" className="btn btn-line btn-small" disabled={api.isDirty('texts')} onClick={() => onList(item.list)}>{LISTS[item.list].name}: ekle, çıkar, sırala</button>}
            {own && !isAddedItem(path) && <button type="button" className="text-btn" disabled={api.busy} onClick={() => void toFirst()}>İlk yazıya dön</button>}
          </div>
        )}
      </div>
    </Sheet>
  )
}
