import { getVilla } from '../data/villas'

const IMAGE_HERO_PATHS = new Set(['/', '/villalar', '/paketler', '/nasil-calisir', '/bilgi-talebi'])

/** Pages that open with a full-bleed photo/video, so the header floats over it. */
export function hasImageHero(path: string) {
  if (IMAGE_HERO_PATHS.has(path)) return true
  const villa = /^\/villalar\/([^/]+)$/.exec(path)
  return villa ? Boolean(getVilla(villa[1])) : false
}
