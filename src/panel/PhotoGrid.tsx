import { useEffect, useRef, useState } from 'react'
import { MAX_PHOTOS } from '../data/collection'
import { photosOf } from '../data/media'
import { addPhoto } from './photos'

interface Waiting {
  key: number
  file: File
  why?: string
  /** Trying once more can help. */
  again?: boolean
}
interface Props {
  villaId: string
  photos: string[]
  change: (next: (now: string[]) => string[]) => void
  /** How many are still on their way. */
  onWaiting: (count: number) => void
}

const swap = (list: string[], i: number, j: number) => list.map((v, k) => (k === i ? list[j] : k === j ? list[i] : v))

/** Photos in the order of the site; the first is the cover. Tapping one shows what can be done with it. */
export function PhotoGrid({ villaId, photos, change, onWaiting }: Props) {
  const [waiting, setWaiting] = useState<Waiting[]>([])
  const [chosen, setChosen] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const nextKey = useRef(0)
  const queue = useRef<Waiting[]>([])
  const running = useRef(false)
  const at = chosen === null ? -1 : photos.indexOf(chosen)

  const underway = waiting.filter((w) => !w.why).length
  useEffect(() => onWaiting(underway), [underway, onWaiting])

  // One after the other: a phone can't hold twenty big photos open at once.
  const work = async () => {
    if (running.current) return
    running.current = true
    for (let w = queue.current.shift(); w; w = queue.current.shift()) {
      const { key } = w
      const res = await addPhoto(w.file)
      if ('id' in res) {
        change((now) => [...now, res.id])
        setWaiting((all) => all.filter((x) => x.key !== key))
      } else setWaiting((all) => all.map((x) => (x.key === key ? { ...x, why: res.why, again: res.again } : x)))
    }
    running.current = false
  }
  const add = (files: File[]) => {
    const fresh = files.slice(0, Math.max(0, MAX_PHOTOS - photos.length - underway)).map((file) => ({ key: nextKey.current++, file }))
    setWaiting((all) => [...all, ...fresh])
    queue.current.push(...fresh)
    void work()
  }
  const again = (w: Waiting) => {
    setWaiting((all) => all.map((x) => (x.key === w.key ? { key: w.key, file: w.file } : x)))
    queue.current.push({ key: w.key, file: w.file })
    void work()
  }

  return (
    <div className="photos">
      <input
        ref={input}
        type="file"
        // Without HEIC in this list an iPhone hands over a JPEG by itself.
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          add([...(e.target.files ?? [])])
          e.target.value = ''
        }}
      />
      <button type="button" className="btn btn-line photos-add" disabled={photos.length + underway >= MAX_PHOTOS} onClick={() => input.current?.click()}>Fotoğraf seç</button>
      <p className="hint" role="status">
        {underway > 0 ? `${underway} fotoğraf yükleniyor…` : photos.length > 0 ? `${photos.length} fotoğraf. Sırasını ya da kapağı değiştirmek için birine dokunun.` : 'Birden çok fotoğrafı aynı anda seçebilirsiniz.'}
      </p>
      <ul className="photo-grid">
        {photos.map((ref, i) => {
          const item = photosOf({ id: villaId, photos: [ref] })[0]
          return (
            <li key={ref}>
              <button type="button" aria-pressed={ref === chosen} aria-label={`${i + 1}. fotoğraf${i === 0 ? ', kapak' : ''}`} onClick={() => setChosen(ref === chosen ? null : ref)}>
                <img src={item?.thumb ?? item?.src ?? ''} alt="" loading="lazy" />
                {i === 0 && <span>Kapak</span>}
              </button>
            </li>
          )
        })}
        {waiting.map((w) => (
          <li key={`w${w.key}`} className={w.why ? 'is-failed' : 'is-waiting'}>
            {w.why ? (
              <>
                <p>{w.why}</p>
                {w.again && <button type="button" onClick={() => again(w)}>Yeniden dene</button>}
                <button type="button" onClick={() => setWaiting((all) => all.filter((x) => x.key !== w.key))}>Kaldır</button>
              </>
            ) : <p>Yükleniyor…</p>}
          </li>
        ))}
      </ul>
      {at >= 0 && (
        <div className="photo-acts" role="group" aria-label={`${at + 1}. fotoğraf için`}>
          <button type="button" disabled={at === 0} onClick={() => change((now) => [now[at], ...now.filter((_, i) => i !== at)])}>Kapak yap</button>
          <button type="button" disabled={at === 0} onClick={() => change((now) => swap(now, at, at - 1))}>Öne al</button>
          <button type="button" disabled={at === photos.length - 1} onClick={() => change((now) => swap(now, at, at + 1))}>Arkaya al</button>
          <button type="button" className="is-danger" onClick={() => { change((now) => now.filter((r) => r !== chosen)); setChosen(null) }}>Kaldır</button>
        </div>
      )}
    </div>
  )
}
