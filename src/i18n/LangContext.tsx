import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tr, type Dict } from './tr'
import { en } from './en'
import { de } from './de'
import { ru } from './ru'
import { isLang, type Lang } from './lang'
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

  const value = useMemo(() => ({ lang, setLang, t: dicts[lang] }), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang outside LangProvider')
  return v
}
