import { useEffect, useRef, type ReactNode } from 'react'
import type { Section } from './describe'
import type { PanelApi } from './Panel'

interface Props {
  title: string
  children: ReactNode
  onClose: () => void
  /** Without these there is nothing to save, only to close. */
  api?: PanelApi
  section?: Section | Section[]
  onSave?: () => Promise<boolean>
  /** For forms that keep their changes themselves until they are saved. */
  dirty?: boolean
  /** What is there now can't be saved. */
  blocked?: boolean
  /** Needs most of a phone's screen. */
  tall?: boolean
}

/** The form for what was tapped: over the lower part of a phone, in the side column of a computer. */
export function Sheet({ title, children, onClose, api, section, onSave, blocked, tall, ...props }: Props) {
  const place = useRef<HTMLFormElement>(null)
  const sections = section === undefined ? [] : [section].flat()
  const dirty = props.dirty ?? sections.some((s) => api?.isDirty(s))

  // A phone would throw its keyboard over the site at once, so only computers start in the first field.
  useEffect(() => {
    const first = place.current?.querySelector<HTMLElement>('textarea, input')
    if (first && window.matchMedia('(hover: hover) and (min-width: 960px)').matches) first.focus()
    else place.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }, [])

  // iPhones slide the keyboard over the page: stay on top of it.
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return
    const lift = () => place.current?.style.setProperty('--keys', `${Math.max(0, window.innerHeight - view.height - view.offsetTop)}px`)
    lift()
    view.addEventListener('resize', lift)
    view.addEventListener('scroll', lift)
    return () => {
      view.removeEventListener('resize', lift)
      view.removeEventListener('scroll', lift)
    }
  }, [])

  const cancel = () => {
    for (const s of sections) api?.discard(s)
    onClose()
  }
  const save = async () => {
    if (dirty && !blocked && (await onSave?.())) onClose()
  }

  return (
    <form ref={place} className={tall ? 'sheet is-tall' : 'sheet'} aria-label={title} noValidate onSubmit={(e) => { e.preventDefault(); void save() }} onKeyDown={(e) => { if (e.key === 'Escape' && !dirty) cancel() }}>
      <h2 tabIndex={-1}>{title}</h2>
      <div className="sheet-body">{children}</div>
      <div className="sheet-acts">
        <button type="button" className="btn btn-quiet" disabled={api?.busy} onClick={cancel}>{onSave ? 'Vazgeç' : 'Kapat'}</button>
        {onSave && <button type="submit" className="btn btn-main" disabled={!dirty || blocked || api?.busy}>{api?.busy ? 'Kaydediliyor…' : 'Kaydet'}</button>}
      </div>
    </form>
  )
}
