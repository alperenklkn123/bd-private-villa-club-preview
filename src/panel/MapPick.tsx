import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { IconPin } from '../components/Icons'
import type { Point } from '../data/villas'

const TILE = 256
/** From here on a villa can be told from its neighbours. */
const CLOSE = 15
const MIN_ZOOM = 3
const MAX_ZOOM = 18

/** Web map coordinates, in pixels at a zoom level. */
const toPixels = ({ lat, lng }: Point, zoom: number) => {
  const world = TILE * 2 ** zoom
  const s = Math.sin((lat * Math.PI) / 180)
  return { x: ((lng + 180) / 360) * world, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world }
}
const toPoint = (x: number, y: number, zoom: number): Point => {
  const world = TILE * 2 ** zoom
  const n = Math.PI - (2 * Math.PI * y) / world
  return { lat: Math.max(-85, Math.min(85, (Math.atan(Math.sinh(n)) * 180) / Math.PI)), lng: Math.max(-180, Math.min(180, (x / world) * 360 - 180)) }
}

/** A town or address on the map, from OpenStreetMap's own search. */
async function findPlace(name: string): Promise<Point | 'none' | 'failed'> {
  try {
    const query = new URLSearchParams({ format: 'jsonv2', limit: '1', 'accept-language': 'tr', q: name })
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok) return 'failed'
    const [hit] = (await res.json()) as { lat: string; lon: string }[]
    return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : 'none'
  } catch {
    return 'failed'
  }
}

/** The map slides under a pin that stays in the middle. Tells null while it is too far out to mean one house. */
export function MapPick({ start, zoom: startZoom, place = '', onPick }: { start: Point; zoom: number; place?: string; onPick: (at: Point | null) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState({ center: start, zoom: startZoom })
  const [why, setWhy] = useState<string | null>(null)
  const [sought, setSought] = useState(place)
  const [seeking, setSeeking] = useState(false)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const spread = useRef(0)

  useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])

  const show = (next: { center: Point; zoom: number }) => {
    setView(next)
    onPick(next.zoom >= CLOSE ? next.center : null)
  }
  const zoomBy = (d: number) => {
    const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, view.zoom + d))
    if (zoom !== view.zoom) show({ ...view, zoom })
  }

  const distance = () => {
    const [a, b] = [...fingers.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.current.size === 2) spread.current = distance()
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const last = fingers.current.get(e.pointerId)
    if (!last) return
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.current.size === 1) {
      const c = toPixels(view.center, view.zoom)
      show({ ...view, center: toPoint(c.x - (e.clientX - last.x), c.y - (e.clientY - last.y), view.zoom) })
    } else if (fingers.current.size === 2) {
      const ratio = distance() / spread.current
      if (ratio > 1.4 || ratio < 0.7) {
        zoomBy(ratio > 1 ? 1 : -1)
        spread.current = distance()
      }
    }
  }
  const up = (e: PointerEvent<HTMLDivElement>) => fingers.current.delete(e.pointerId)

  const locate = () => {
    setWhy(null)
    if (!navigator.geolocation) return setWhy('Bu cihaz konumunu bildiremiyor. Haritayı elinizle kaydırın.')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => show({ center: { lat: coords.latitude, lng: coords.longitude }, zoom: 17 }),
      () => setWhy('Konumunuz alınamadı. Haritayı elinizle kaydırın.'),
      { enableHighAccuracy: true, timeout: 12_000 },
    )
  }

  // Lands a little too far out on purpose: the middle of a town is not the villa.
  const seek = async () => {
    if (!sought.trim() || seeking) return
    setSeeking(true)
    setWhy(null)
    const found = await findPlace(sought.trim())
    setSeeking(false)
    if (found === 'none') setWhy('Bu yer bulunamadı. Yakındaki ilçenin adını yazmayı deneyin.')
    else if (found === 'failed') setWhy('Arama şu an çalışmıyor. Haritayı elinizle kaydırın.')
    else show({ center: found, zoom: CLOSE - 1 })
  }

  const c = toPixels(view.center, view.zoom)
  const [left, top] = [c.x - size.w / 2, c.y - size.h / 2]
  const count = 2 ** view.zoom
  const tiles: { x: number; y: number }[] = []
  if (size.w) {
    for (let y = Math.max(0, Math.floor(top / TILE)); y <= Math.min(count - 1, Math.floor((top + size.h) / TILE)); y++) {
      for (let x = Math.floor(left / TILE); x <= Math.floor((left + size.w) / TILE); x++) tiles.push({ x, y })
    }
  }

  return (
    <div className="map-pick">
      <div className="map-seek field">
        <label htmlFor="seek" className="sr-only">Yer adı ya da adres</label>
        <input id="seek" type="search" enterKeyHint="search" value={sought} maxLength={120} placeholder="Yer adı ya da adres" autoComplete="off" onChange={(e) => setSought(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void seek() } }} />
        <button type="button" className="btn btn-line" disabled={seeking || !sought.trim()} onClick={() => void seek()}>{seeking ? 'Aranıyor…' : 'Bul'}</button>
      </div>
      <div ref={box} className="map-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => zoomBy(1)}>
        {tiles.map(({ x, y }) => (
          <img
            key={`${view.zoom}/${x}/${y}`}
            src={`https://tile.openstreetmap.org/${view.zoom}/${((x % count) + count) % count}/${y}.png`}
            alt=""
            draggable={false}
            style={{ transform: `translate(${Math.round(x * TILE - left)}px, ${Math.round(y * TILE - top)}px)` }}
          />
        ))}
        <span className="map-pick-pin" aria-hidden="true"><IconPin width={40} height={40} /></span>
        <small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></small>
      </div>
      <div className="map-tools">
        <button type="button" className="round" onClick={() => zoomBy(-1)} aria-label="Uzaklaştır">−</button>
        <button type="button" className="round" onClick={() => zoomBy(1)} aria-label="Yaklaştır">+</button>
        <button type="button" className="btn btn-line btn-small" onClick={locate}>Şu an villadayım</button>
      </div>
      <p className="hint" role="status">
        {why ?? (view.zoom < CLOSE ? 'Villanın sokağını görene kadar + ile yaklaştırın.' : 'Haritayı parmağınızla kaydırıp işaretin ucunu villanın üstüne getirin.')}
      </p>
    </div>
  )
}
