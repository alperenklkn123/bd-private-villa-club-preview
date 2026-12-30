import { useRef, useState } from 'react'
import { allVillas, shownPlaces, shownVillas } from '../data/collection'
import { pictured, sharedMedia, slidesFor, viewSlide, villaCover } from '../data/media'
import { VIDEO_SLOT, type Picture } from '../data/pictures'
import { placeNames, slotName } from './describe'
import type { PanelApi } from './Panel'
import { addPhoto, addVideo, PAGE_WIDE } from './photos'
import { Sheet } from './Sheet'

const COVERS: Record<string, string> = { 'page.villalar': '105', 'page.paketler': '103', 'page.nasil-calisir': '102', 'page.bilgi-talebi': '101' }

/** A photo of a page itself, or the video the home page opens with. */
export function PictureSheet({ api, slot, onClose, onOpen }: { api: PanelApi; slot: string; onClose: () => void; onOpen: (slot: string) => void }) {
  const pictures = api.draftOf('pictures')
  const c = api.saved.collection.value
  const names = placeNames(c, api.saved.texts.value)
  const now = pictures[slot]
  const [loading, setLoading] = useState(false)
  const [why, setWhy] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const isHero = slot === VIDEO_SLOT
  const isPlace = slot.startsWith('place.')

  const villas = shownVillas(api.saved.villas.value, c)
  const slides = slidesFor(shownPlaces(c, villas), allVillas(api.saved.villas.value, c), pictures)
  // A place the club added comes into the show with its first photo.
  const bare = shownPlaces(c, villas).filter((d) => !slides.some((s) => s.destinationId === d.id)).map((d) => ({ destinationId: d.id, slot: `place.${d.id}`, src: '' }))
  const own = isHero ? sharedMedia.heroVideo : COVERS[slot] ? villaCover(COVERS[slot]) : undefined
  const page = pictured(slot, pictures, own)
  const src = isPlace ? slides.find((s) => s.slot === slot)?.src : slot === 'home.view' ? viewSlide(pictures).src : page?.kind === 'video' ? page.poster : page?.src

  const put = (picture: Picture | undefined) => {
    const next = { ...pictures }
    if (picture) next[slot] = picture
    else delete next[slot]
    api.edit('pictures', next)
  }
  const take = async (file: File) => {
    setLoading(true)
    setWhy(null)
    const res = file.type.startsWith('video/') ? await addVideo(file) : await addPhoto(file, PAGE_WIDE)
    setLoading(false)
    if ('why' in res) setWhy(res.why)
    else put({ x: 50, ...('id' in res ? { photo: res.id } : res) })
  }

  return (
    <Sheet title={slotName(slot, names)} api={api} section="pictures" blocked={loading} onSave={() => api.commit('pictures', api.draftOf('pictures'), now?.video ? 'Video kaydedildi.' : 'Fotoğraf kaydedildi.')} onClose={onClose} tall>
      {isPlace && (
        <div className="slides" role="group" aria-label="Sırayla görünen fotoğraflar">
          {[...slides, ...bare].map((s) => (
            <button key={s.destinationId} ref={s.slot === slot ? (el) => el?.parentElement?.scrollTo({ left: el.offsetLeft - 60 }) : undefined} type="button" aria-pressed={s.slot === slot} disabled={loading || (api.isDirty('pictures') && s.slot !== slot)} onClick={() => onOpen(s.slot!)}>
              {s.src ? <img src={s.src} alt="" /> : <i>Fotoğraf yok</i>}
              <span>{names[s.destinationId].split(',')[0]}</span>
            </button>
          ))}
        </div>
      )}
      {src && <img className="sheet-photo" src={src} alt="" style={{ objectPosition: `${now?.x ?? 50}% 50%` }} />}
      {isHero && <p className="hint">{now ? (now.video ? 'Burada sizin videonuz oynuyor.' : 'Burada sizin fotoğrafınız duruyor.') : 'Burada sitenin açılış videosu oynuyor.'}</p>}
      <input
        ref={input}
        type="file"
        accept={isHero ? 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime' : 'image/jpeg,image/png,image/webp'}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void take(file)
        }}
      />
      <button type="button" className="btn btn-line photos-add" disabled={loading} onClick={() => input.current?.click()}>
        {loading ? 'Yükleniyor…' : isHero ? 'Yeni video ya da fotoğraf seç' : 'Yeni fotoğraf seç'}
      </button>
      <p className="hint" role="status">{loading ? 'Bitene kadar bu ekranı kapatmayın.' : isHero ? 'Yatay çekilmiş, 10–20 saniyelik bir video en iyisidir. Sesi sitede çalmaz.' : 'Yatay ve büyük bir fotoğraf en iyisidir.'}</p>
      {why && <p className="field-error" role="alert">{why}</p>}
      {now && !loading && (
        <>
          <div className="field range">
            <label htmlFor="focus">Ekrana sığmayınca görünen kısım</label>
            <input id="focus" type="range" min={0} max={100} step={5} value={now.x} aria-valuetext={now.x < 35 ? 'Sol taraf' : now.x > 65 ? 'Sağ taraf' : 'Orta'} onChange={(e) => put({ ...now, x: Number(e.target.value) })} />
            <p className="range-ends" aria-hidden="true"><span>Sol</span><span>Orta</span><span>Sağ</span></p>
          </div>
          <button type="button" className="text-btn" onClick={() => put(undefined)}>{isHero ? 'İlk videoya dön' : 'İlk fotoğrafa dön'}</button>
        </>
      )}
    </Sheet>
  )
}
