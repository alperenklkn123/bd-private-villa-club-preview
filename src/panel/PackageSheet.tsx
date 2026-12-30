import { useState } from 'react'
import { PACKAGE_LIMITS, type MembershipPackage } from '../data/packages'
import { originals, tidy } from '../i18n/texts'
import { mentions } from './describe'
import { Growing } from './Growing'
import { aroundOf, rewrite, standing } from './languages'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'
import { Stepper } from './VillaFields'

const swap = <T,>(list: T[], i: number, j: number) => list.map((v, k) => (k === i ? list[j] : k === j ? list[i] : v))
const clean = (name: string) => name.replace(/[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}]+/gu, ' ').trim()

interface Props {
  api: PanelApi
  id: string
  onClose: () => void
  /** Another package of the same form. */
  onOpen: (id: string) => void
  /** Numbers or names changed that sentences on the site repeat. */
  onMentions: () => void
}

/** A package: its numbers appear everywhere on the site by themselves. */
export function PackageSheet({ api, id, onClose, onOpen, onMentions }: Props) {
  const all = api.draftOf('packages')
  const saved = api.saved.packages.value
  const i = all.findIndex((p) => p.id === id)
  const pkg = all[i]
  const path = `packages.tagline.${id}`
  const texts = api.draftOf('texts')
  const c = aroundOf(api.saved)
  const [name, setName] = useState(pkg?.name ?? '')
  const [line, setLine] = useState(() => (texts.tr?.[path] ?? standing(c, 'tr', path)).trim())
  const [asking, setAsking] = useState(false)
  if (!pkg) return null

  const before = saved.find((p) => p.id === id)
  const stale = before !== undefined && before.weeksPerYear !== pkg.weeksPerYear && !api.isDirty('texts')
  const isNew = !before
  const twice = all.some((p) => p.id !== id && p.name.toLocaleLowerCase('tr') === clean(name).toLocaleLowerCase('tr'))
  const put = (patch: Partial<MembershipPackage>) => api.edit('packages', all.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const rename = (v: string) => {
    setName(v)
    if (clean(v)) put({ name: clean(v) })
  }
  const describeIt = (v: string) => {
    setLine(v)
    if (tidy(path, v)) api.edit('texts', rewrite(api.saved.texts.value, c, [path], { tr: { [path]: v } }, false))
  }

  const save = async (next = all) => {
    const said = (list: MembershipPackage[]) => list.map((p) => [p.id, p.name, p.weeksPerYear, p.termYears, p.priority].join()).sort().join('|')
    const repeats = said(saved) !== said(next)
    if (api.isDirty('texts') && !(await api.commit('texts', texts, api.isDirty('packages') ? '' : 'Paket kaydedildi.'))) return false
    if (JSON.stringify(next) !== JSON.stringify(saved) && !(await api.commit('packages', next, 'Paket kaydedildi.'))) return false
    if (repeats) onMentions()
    // The mentions take this form's place.
    return !repeats
  }
  const add = () => {
    let n = 1
    while (all.some((p) => p.id === `paket-${n}`) || texts.tr?.[`packages.tagline.paket-${n}`]) n++
    const fresh = { id: `paket-${n}`, name: `Paket ${n}`, weeksPerYear: 1, termYears: 5, priority: false }
    api.edit('packages', [...all, fresh])
    onOpen(fresh.id)
  }

  return (
    <Sheet title={isNew ? 'Yeni paket' : `${pkg.name} paketi`} api={api} section={['packages', 'texts']} blocked={!clean(name) || twice || !line.trim()} onSave={() => save()} onClose={onClose} tall>
      <div className="fields">
        <div className="field">
          <label htmlFor="pkg-name">Paketin adı</label>
          <input id="pkg-name" value={name} maxLength={PACKAGE_LIMITS.name} autoComplete="off" aria-invalid={!clean(name) || twice} onChange={(e) => rename(e.target.value)} />
          {twice && <p className="field-error">Bu adda bir paket zaten var.</p>}
          {!clean(name) && <p className="field-error">Burası boş kalamaz.</p>}
        </div>
        <div className="field">
          <label htmlFor="pkg-line">Kısa tanıtımı</label>
          <Growing id="pkg-line" value={line} max={300} invalid={!isNew && !line.trim()} onChange={describeIt} />
          <p className={!isNew && !line.trim() ? 'field-error' : 'hint'}>{isNew ? 'Kartta sayının altında görünür. Örnek: “Yılda iki hafta; yaz ve farklı bir dönem için.”' : line.trim() ? (stale ? 'Hafta sayısı değişti. Bu cümlede de geçiyorsa düzeltin.' : 'Diğer dillere kendiliğinden çevrilir.') : 'Burası boş kalamaz.'}</p>
        </div>
      </div>
      <ul className="rows">
        <Stepper label="Her yıl kaç hafta" value={pkg.weeksPerYear} limits={[1, PACKAGE_LIMITS.weeks]} onChange={(n) => put({ weeksPerYear: n })} />
        <Stepper label="Üyelik kaç yıl" value={pkg.termYears} limits={[1, PACKAGE_LIMITS.years]} onChange={(n) => put({ termYears: n })} />
        <li>
          <label className="toggle">
            <span>Rezervasyon önceliği</span>
            <input type="checkbox" role="switch" checked={pkg.priority} onChange={(e) => put({ priority: e.target.checked })} />
          </label>
        </li>
      </ul>
      {!isNew && (
        <div className="sheet-more">
          <button type="button" className="btn btn-line btn-small" disabled={i === 0} onClick={() => api.edit('packages', swap(all, i, i - 1))}>Öne al</button>
          <button type="button" className="btn btn-line btn-small" disabled={i === all.length - 1} onClick={() => api.edit('packages', swap(all, i, i + 1))}>Arkaya al</button>
          {saved.length > 1 && !asking && <button type="button" className="btn btn-quiet btn-small is-danger" disabled={api.busy} onClick={() => setAsking(true)}>Kaldır</button>}
        </div>
      )}
      {asking && (
        <div className="log-ask">
          <p>{pkg.name} paketi siteden kalkar. Geçmiş’ten geri getirebilirsiniz.</p>
          <button type="button" className="btn btn-quiet" onClick={() => setAsking(false)}>Vazgeç</button>
          <button type="button" className="btn btn-main" disabled={api.busy} onClick={() => void save(saved.filter((p) => p.id !== id))}>Paketi kaldır</button>
        </div>
      )}
      {!isNew && !api.isDirty('packages') && !api.isDirty('texts') && all.length < PACKAGE_LIMITS.count && (
        <button type="button" className="btn btn-line photos-add" onClick={add}>Yeni paket ekle</button>
      )}
    </Sheet>
  )
}

export function MentionsSheet({ api, onOpen, onClose }: { api: PanelApi; onOpen: (path: string) => void; onClose: () => void }) {
  const texts = api.saved.texts.value.tr ?? {}
  return (
    <Sheet title="Paket kaydedildi" onClose={onClose}>
      <p className="hint">Kartlar, tablo ve form kendiliğinden güncellendi. Paketlerin adı, süresi ya da haftaları bu yazılarda da geçiyor. Yanlış kalan varsa dokunup düzeltin.</p>
      <ul className="items">
        {mentions(texts).map((path) => (
          <li key={path}><button type="button" onClick={() => onOpen(path)}><span>{texts[path] ?? originals.get(path)}</span></button></li>
        ))}
      </ul>
    </Sheet>
  )
}
