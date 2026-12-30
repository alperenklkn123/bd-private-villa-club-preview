import { useEffect, useRef, useState } from 'react'
import { freeKey, isAddedItem, LISTS, orderOf, pathOf, type ListId } from '../data/lists'
import { tidy } from '../i18n/texts'
import { TOGETHER } from './describe'
import { Growing } from './Growing'
import { aroundOf, rewrite, standing } from './languages'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'

const swap = (list: string[], i: number, j: number) => list.map((v, k) => (k === i ? list[j] : k === j ? list[i] : v))
const capital = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1)

/** Adds to a list on the site, takes off it, changes its order. Tapping an item shows what can be done with it. */
export function ListSheet({ api, list, onClose }: { api: PanelApi; list: ListId; onClose: () => void }) {
  const { size, max, fields: names, name, item } = LISTS[list]
  const fields = names.length ? [...names] : ['']
  const lists = api.draftOf('lists')
  const texts = api.draftOf('texts')
  const c = aroundOf(api.saved)
  const order = orderOf(lists, list)
  const [chosen, setChosen] = useState<string | null>(null)
  const [fresh, setFresh] = useState<Record<string, string> | null>(null)
  const at = chosen === null ? -1 : order.indexOf(chosen)
  const now = useRef<HTMLElement | null>(null)
  const adding = fresh !== null
  // What was just added, moved or opened stays in view.
  useEffect(() => {
    now.current?.scrollIntoView({ block: 'nearest' })
    if (adding) now.current?.querySelector('textarea')?.focus()
  }, [at, chosen, adding])
  const gone = Array.from({ length: size }, (_, i) => String(i)).filter((k) => !order.includes(k))

  const read = (key: string, field: string) => {
    const path = pathOf(list, key, field)
    return (texts.tr?.[path] ?? standing(c, 'tr', path)).trim() || 'Yazısı yok, sitede görünmüyor'
  }
  const put = (next: string[]) => api.edit('lists', { ...lists, [list]: next })
  const ready = fresh !== null && fields.every((f) => fresh[f]?.trim())
  /** Everything as it is with the new item at the end. */
  const withFresh = () => {
    if (!fresh || !ready) return { key: null, texts, lists }
    const key = freeKey(list, lists, Object.keys(texts.tr ?? {}))
    const words = Object.fromEntries(fields.map((f) => [pathOf(list, key, f), tidy('', fresh[f])]))
    return { key, texts: rewrite(texts, c, Object.keys(words), { tr: words }, false), lists: { ...lists, [list]: [...order, key] } }
  }
  const add = () => {
    const next = withFresh()
    api.edit('texts', next.texts)
    api.edit('lists', next.lists)
    setFresh(null)
    setChosen(next.key)
  }
  // The new words first: if the second save fails, nothing on the site points to a missing text.
  const save = async () => {
    const next = withFresh()
    if ((next.key || api.isDirty('texts')) && !(await api.commit('texts', next.texts, ''))) return false
    return api.commit('lists', next.lists, `${name} kaydedildi.`)
  }

  return (
    <Sheet title={name} api={api} section={['lists', 'texts']} dirty={ready || api.isDirty('lists') || api.isDirty('texts')} blocked={adding && !ready} onSave={save} onClose={onClose} tall>
      <ol className="items">
        {order.map((key, i) => (
          <li key={key} ref={i === at ? (el) => { now.current = el } : undefined}>
            <button type="button" aria-expanded={key === chosen} onClick={() => setChosen(key === chosen ? null : key)}>
              <span>{read(key, fields[0])}</span>
            </button>
            {i === at && (
              <div className="photo-acts" role="group" aria-label={`${capital(item)} için`}>
                <button type="button" disabled={i === 0} onClick={() => put(swap(order, i, i - 1))}>Yukarı al</button>
                <button type="button" disabled={i === order.length - 1} onClick={() => put(swap(order, i, i + 1))}>Aşağı al</button>
                <button type="button" className="is-danger" disabled={order.length === 1} onClick={() => { put(order.filter((k) => k !== key)); setChosen(null) }}>Kaldır</button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {fresh ? (
        <div className="fields new-item" ref={(el) => { now.current = el }}>
          <h3>Yeni {item}</h3>
          {fields.map((f) => (
            <div key={f} className="field">
              <label htmlFor={`new-${f}`} className={f ? undefined : 'sr-only'}>{f ? TOGETHER[f] : 'Yazı'}</label>
              <Growing id={`new-${f}`} value={fresh[f] ?? ''} invalid={false} onChange={(v) => setFresh({ ...fresh, [f]: v })} />
            </div>
          ))}
          <div className="sheet-more">
            <button type="button" className="btn btn-main btn-small" disabled={!ready} onClick={add}>Listeye ekle</button>
            <button type="button" className="btn btn-quiet btn-small" onClick={() => setFresh(null)}>Eklemekten vazgeç</button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-line photos-add" disabled={order.length >= max} onClick={() => { setFresh({}); setChosen(null) }}>Yeni {item} ekle</button>
      )}
      <p className="hint">
        {order.length >= max ? `En fazla ${max} ${item} olabilir.` : 'Yazıyı değiştirmek için sitede üzerine dokunun.'}
        {order.some((k) => isAddedItem(pathOf(list, k, fields[0]))) && ` Yeni ${item} diğer dillerde çevrilince görünür.`}
      </p>
      {gone.length > 0 && !fresh && (
        <>
          <h3>Siteden kaldırılanlar</h3>
          <ul className="items is-gone">
            {gone.map((key) => (
              <li key={key}>
                <span>{read(key, fields[0])}</span>
                <button type="button" className="btn btn-line btn-small" disabled={order.length >= max} onClick={() => put([...order, key])}>Geri koy</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  )
}
