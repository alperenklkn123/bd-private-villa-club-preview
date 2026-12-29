import { useEffect, useState } from 'react'
import { loadHistory, parseSection, type HistoryEntry } from './api'
import { defaults, describe, type Section } from './describe'
import type { PanelApi } from './Panel'

export const NAMES: Record<Section, string> = { occupancy: 'Dolu tarihler', villas: 'Villa bilgileri', contact: 'İletişim bilgileri', texts: 'Yazılar' }
export const SECTIONS = Object.keys(NAMES) as Section[]

export interface Row {
  section: Section
  entry: HistoryEntry
  changes: string[]
}

function rowsOf<S extends Section>(section: S, entries: HistoryEntry[]): Row[] {
  return entries.flatMap((entry, i) => {
    const before = entries[i + 1]
    // The list ends at the 50 newest: without the one before it, the oldest can't be described.
    if (!before && entry.version > 1) return []
    const from = before ? parseSection(section, before.value) : defaults[section]
    const to = parseSection(section, entry.value)
    return from && to ? [{ section, entry, changes: describe(section, from, to) }] : []
  })
}

export const when = (iso: string) => new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Everything saved so far, newest first; loaded again after each save. */
export function useHistory(api: PanelApi): Row[] | 'loading' | 'failed' {
  const [rows, setRows] = useState<Row[] | 'loading' | 'failed'>('loading')
  const versions = SECTIONS.map((s) => api.saved[s].version).join()

  useEffect(() => {
    let current = true
    const load = async () => {
      const lists = await Promise.all(SECTIONS.map(loadHistory))
      if (!current) return
      const found = lists.flatMap((res, i) => (res.ok ? rowsOf(SECTIONS[i], res.data) : []))
      setRows(lists.every((l) => l.ok) ? found.sort((a, b) => (a.entry.at < b.entry.at ? 1 : -1)) : 'failed')
    }
    void load()
    return () => {
      current = false
    }
  }, [versions])
  return rows
}
