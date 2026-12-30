import { useCallback, useState } from 'react'
import { MIN_PHOTOS } from '../data/collection'
import { photosOf, refOf } from '../data/media'
import { destinations, type Point } from '../data/villas'
import { MapPick } from './MapPick'
import type { PanelApi } from './Panel'
import { PhotoGrid } from './PhotoGrid'
import { Sheet } from './Sheet'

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

/** The spot on the map: villas added in the panel have their own, the first ones share Kalkan's until they get one. */
export function MapSheet({ api, villaId, onClose }: Props) {
  const c = api.draftOf('collection')
  const added = c.villas[villaId]
  const [far, setFar] = useState(false)
  const [start] = useState(added?.at ?? c.spots[villaId] ?? destinations[0].location!)
  const put = (at: Point) => api.edit('collection', added
    ? { ...c, villas: { ...c.villas, [villaId]: { ...added, at } } }
    : { ...c, spots: { ...c.spots, [villaId]: at } })
  const save = (next = c) => api.commit('collection', next, 'Konum kaydedildi.')
  const toFirst = async () => {
    const spots = { ...c.spots }
    delete spots[villaId]
    if (await save({ ...c, spots })) onClose()
  }
  return (
    <Sheet title={`Villa ${villaId} konumu`} api={api} section="collection" blocked={far} onSave={() => save()} onClose={onClose} tall>
      <MapPick start={start} zoom={16} onPick={(at) => { setFar(!at); if (at) put(at) }} />
      {api.saved.collection.value.spots[villaId] && <button type="button" className="text-btn" disabled={api.busy} onClick={() => void toFirst()}>İlk konuma dön</button>}
    </Sheet>
  )
}
