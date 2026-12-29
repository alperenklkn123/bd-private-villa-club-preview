import { useEffect, useRef, useState } from 'react'
import type { FromSite, ToSite } from '../edit/frame'

/** A page of the site with content that isn't saved, only to look at. */
export function Preview({ path, content }: { path: string; content: Record<string, unknown> }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const listen = (e: MessageEvent<FromSite>) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data.bd === 'ready') setReady(true)
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  }, [])
  const text = JSON.stringify(content)
  useEffect(() => {
    if (!ready) return
    const tell = (m: ToSite) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
    tell({ bd: 'draft', content: JSON.parse(text) as Record<string, unknown> })
    tell({ bd: 'go', path })
  }, [ready, text, path])
  return <iframe ref={frame} className="preview" name="bd-onizle" title="Önizleme" src="/" />
}
