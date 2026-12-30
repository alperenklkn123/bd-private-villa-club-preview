import { useLayoutEffect, useRef } from 'react'

interface Props {
  id: string
  value: string
  invalid: boolean
  max?: number
  lang?: string
  onChange: (v: string) => void
}

/** A text field as tall as its text. */
export function Growing({ id, value, invalid, max = 3000, lang, onChange }: Props) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + 2}px`
    }
    fit()
    // Inside something closed it has no height yet.
    const seen = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0 && el.scrollHeight > el.clientHeight + 2) fit()
    })
    seen.observe(el)
    return () => seen.disconnect()
  }, [value])
  return <textarea ref={box} id={id} lang={lang} rows={1} maxLength={max} value={value} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} />
}
