import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tr, type Dict } from './tr'
import { en } from './en'
import { de } from './de'
import { ru } from './ru'
import { isLang, type Lang } from './lang'
import { mapTexts } from './texts'
import { editing, useContent } from '../lib/liveContent'
import { readStore, writeStore } from '../storage'

export type { Lang }
const dicts: Record<Lang, Dict> = { tr, en, de, ru }
const KEY = 'bdvc-lang'

interface LangState {
  lang: Lang
  setLang: (l: Lang) => void
  t: Dict
}

const Ctx = createContext<LangState | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    // The panel changes the Turkish texts, whatever language this browser last read the site in.
    if (editing) return 'tr'
    const saved = readStore<string>(KEY, 'tr')
    return isLang(saved) ? saved : 'tr'
  })

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    writeStore(KEY, l)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const { texts, mark } = useContent()
  const t = useMemo(() => {
    const changed = texts[lang]
    if (!changed && !mark) return dicts[lang]
    return mapTexts(dicts[lang], (path, text) => {
      const now = changed?.[path] ?? text
      return mark ? mark(path, now) : now
    })
  }, [lang, texts, mark])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang outside LangProvider')
  return v
}
