import { useEffect, useRef, useState } from 'react'
import { saveSection, translateTexts, type Saved } from './api'
import { same } from './merge'
import { parts, untranslated, withTranslations } from './languages'

const sourcesOf = (saved: Saved) => untranslated({ texts: saved.texts.value, collection: saved.collection.value, lists: saved.lists.value })
const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms))

interface Props {
  saved: Saved | null
  /** Waits for a save under way, then keeps others off while `work` runs. */
  alone: (work: () => Promise<void>) => Promise<void>
  /** The texts with translations in them, saved in place of the version they came from. */
  accept: (next: Saved['texts'], from: number) => void
}

export type Translating = 'idle' | 'working' | 'done' | 'failed'

/**
 * Translates whatever has no English, German or Russian yet, right after it is saved. Each
 * text is tried once; after that only when the club asks for it or opens the panel again.
 */
export function useTranslation({ saved, alone, accept }: Props): { state: Translating; retry: () => void; dismiss: () => void; settle: () => void } {
  const [state, setState] = useState<Translating>('idle')
  const [round, setRound] = useState(0)
  const tried = useRef(new Map<string, string>())
  const running = useRef(false)
  const latest = useRef(saved)
  const tools = useRef({ alone, accept })
  useEffect(() => {
    latest.current = saved
    tools.current = { alone, accept }
  })

  useEffect(() => {
    const fresh = () => {
      if (!latest.current) return {}
      return Object.fromEntries(Object.entries(sourcesOf(latest.current)).filter(([path, text]) => tried.current.get(path) !== text))
    }
    const work = async () => {
      if (running.current) return
      running.current = true
      let failed = false
      // Texts saved meanwhile are taken along.
      for (let todo = fresh(); Object.keys(todo).length; todo = fresh()) {
        setState('working')
        for (const part of parts(todo)) {
          for (const [path, text] of Object.entries(part)) tried.current.set(path, text)
          const res = await translateTexts(part)
          if (!res.ok) {
            failed = true
            continue
          }
          await tools.current.alone(async () => {
            const now = latest.current!
            const next = withTranslations(now.texts.value, part, sourcesOf(now), res.data)
            if (same(next, now.texts.value)) return
            const done = await saveSection('texts', now.texts.version, next)
            if (done.ok) tools.current.accept(done.data, now.texts.version)
            else failed = true
          })
          // The screen takes the saved version in before the next part builds on it.
          await pause(50)
          if (latest.current && Object.entries(sourcesOf(latest.current)).some(([path, text]) => part[path] === text)) failed = true
        }
      }
      running.current = false
      setState((s) => (failed ? 'failed' : s === 'working' ? 'done' : s))
    }
    if (saved) void work()
  }, [saved, round])

  return {
    state,
    dismiss: () => setState('idle'),
    /** "Done" belongs to the save it followed. */
    settle: () => setState((s) => (s === 'done' ? 'idle' : s)),
    retry: () => {
      tried.current.clear()
      setRound((n) => n + 1)
    },
  }
}
