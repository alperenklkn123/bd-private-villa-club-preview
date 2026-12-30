import type { Lang } from '../i18n/lang'
import type { PanelApi } from './Panel'
import { TURKISH_NAMES } from './describe'
import { Growing } from './Growing'
import { aroundOf, OTHERS, standing, type Typed } from './languages'

interface Props {
  api: PanelApi
  fields: { path: string; label: string }[]
  typed: Typed
  set: (lang: Lang, path: string, text: string) => void
  /** The Turkish text differs from the saved one. */
  changed: boolean
  keep: boolean
  setKeep: (keep: boolean) => void
}

/** The same text in the other languages: translated by itself, unless the club writes it here. */
export function OtherLanguages({ api, fields, typed, set, changed, keep, setKeep }: Props) {
  const saved = api.saved.texts.value
  const c = aroundOf(api.saved)
  return (
    <>
      {changed ? (
        <div>
          <label className="toggle">
            <span>Diğer dillere de çevrilsin</span>
            <input type="checkbox" role="switch" checked={!keep} onChange={(e) => setKeep(!e.target.checked)} />
          </label>
          <p className="hint">{keep ? 'İngilizce, Almanca ve Rusça yazı olduğu gibi kalır.' : 'Kaydedince İngilizce, Almanca ve Rusçası kendiliğinden yazılır.'}</p>
        </div>
      ) : (
        <p className="hint">Türkçesi değişince İngilizce, Almanca ve Rusçası kendiliğinden çevrilir.</p>
      )}
      <details className="langs">
        <summary>İngilizce, Almanca, Rusça</summary>
        <div className="fields">
          {OTHERS.map((lang) => (
            <fieldset key={lang}>
              <legend>{TURKISH_NAMES[lang]}</legend>
              {fields.map((f) => {
                const now = saved[lang]?.[f.path] ?? standing(c, lang, f.path)
                const id = `${lang}-${f.path}`
                return (
                  <div key={f.path} className="field">
                    <label htmlFor={id} className={fields.length === 1 ? 'sr-only' : undefined}>{fields.length === 1 ? TURKISH_NAMES[lang] : f.label}</label>
                    <Growing id={id} lang={lang} value={typed[lang]?.[f.path] ?? now.trim()} invalid={false} onChange={(v) => set(lang, f.path, v)} />
                  </div>
                )
              })}
            </fieldset>
          ))}
          <p className="hint">Buraya kendiniz yazarsanız sizin yazdığınız kalır. Boş bırakırsanız yeniden çevrilir.</p>
        </div>
      </details>
    </>
  )
}
