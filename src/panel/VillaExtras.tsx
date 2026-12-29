import { useCallback, useState } from 'react'
import { MAX_ABOUT, MIN_PHOTOS, oneLine, type AddedVilla } from '../data/collection'
import { photosOf, refOf } from '../data/media'
import { destinations } from '../data/villas'
import { MapPick } from './MapPick'
import type { PanelApi } from './Panel'
import { PhotoGrid } from './PhotoGrid'
import { Sheet } from './Sheet'
import { Growing } from './TextSheet'

interface Props {
  api: PanelApi
  villaId: string
  onClose: () => void
}

/** Photos of any villa. */
export function PhotosSheet({ api, villaId, onClose }: Props) {
  // Uploads finish while others are being moved around, so the list lives here.
  const [photos, setPhotos] = useState(() => api.saved.collection.value.photos[villaId] ?? photosOf({ id: villaId }).map(refOf))
  const [waiting, setWaiting] = useState(0)
  const [dirty, setDirty] = useState(false)
  const change = useCallback((next: (now: string[]) => string[]) => {
    setDirty(true)
    setPhotos(next)
  }, [])
  const few = photos.length < MIN_PHOTOS
  const save = () => {
    const c = api.saved.collection.value
    return api.commit('collection', { ...c, photos: { ...c.photos, [villaId]: photos } }, `Villa ${villaId} fotoğrafları kaydedildi.`)
  }
  return (
    <Sheet title={`Villa ${villaId} fotoğrafları`} api={api} dirty={dirty} blocked={few || waiting > 0} onSave={save} onClose={onClose} tall>
      <PhotoGrid villaId={villaId} photos={photos} change={change} onWaiting={setWaiting} />
      {few && <p className="field-error">En az {MIN_PHOTOS} fotoğraf olmalı.</p>}
    </Sheet>
  )
}

function useAdded(api: PanelApi, villaId: string) {
  const c = api.draftOf('collection')
  return {
    villa: c.villas[villaId],
    edit: (patch: Partial<AddedVilla>) => api.edit('collection', { ...c, villas: { ...c.villas, [villaId]: { ...c.villas[villaId], ...patch } } }),
  }
}

/** The text about a villa added in the panel; the first villas have theirs among the site's texts. */
export function AboutSheet({ api, villaId, onClose }: Props) {
  const { villa, edit } = useAdded(api, villaId)
  const [typed, setTyped] = useState(villa.about)
  const empty = !oneLine(typed)
  return (
    <Sheet title="Villa hakkında" api={api} section="collection" blocked={empty} onSave={() => api.commit('collection', api.draftOf('collection'), 'Yazı kaydedildi.')} onClose={onClose}>
      <div className="fields">
        <div className="field">
          <label htmlFor="about" className="sr-only">Villa hakkında</label>
          <Growing id="about" value={typed} invalid={empty} max={MAX_ABOUT} onChange={(v) => { setTyped(v); if (oneLine(v)) edit({ about: oneLine(v) }) }} />
          {empty && <p className="field-error">Burası boş kalamaz.</p>}
        </div>
        <p className="hint">Türkçe yazı değişir. Diğer dillerde villanın bilgilerinden kısa bir cümle görünür.</p>
      </div>
    </Sheet>
  )
}

export function MapSheet({ api, villaId, onClose }: Props) {
  const { villa, edit } = useAdded(api, villaId)
  const [far, setFar] = useState(false)
  const [start] = useState(villa.at ?? destinations[0].location!)
  return (
    <Sheet title={`Villa ${villaId} konumu`} api={api} section="collection" blocked={far} onSave={() => api.commit('collection', api.draftOf('collection'), 'Konum kaydedildi.')} onClose={onClose} tall>
      <MapPick start={start} zoom={16} onPick={(at) => { setFar(!at); if (at) edit({ at }) }} />
    </Sheet>
  )
}
