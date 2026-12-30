/**
 * Photos and videos uploaded in the panel (Cloudflare R2). The panel has already made them small;
 * each is kept in two sizes under a random name and never changed or deleted, so an
 * old state of the site can always be brought back with its photos.
 */

/** The part of R2 used here. */
export interface PhotoStore {
  put(key: string, value: ArrayBuffer | ReadableStream, options: { httpMetadata: { contentType: string } }): Promise<unknown>
  get(key: string, options?: { range?: Headers }): Promise<{ body: ReadableStream | null; size?: number; range?: { offset?: number; length?: number } } | null>
}
export interface PhotosEnv {
  /** Missing until the storage is set up. */
  PHOTOS?: PhotoStore
}

const MAX_SIZE = 3_000_000

/** Only what the panel makes: a complete JPEG. */
async function jpeg(v: unknown): Promise<ArrayBuffer | null> {
  if (!(v instanceof Blob) || v.size < 500 || v.size > MAX_SIZE) return null
  const data = await v.arrayBuffer()
  const b = new Uint8Array(data)
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff && b.at(-2) === 0xff && b.at(-1) === 0xd9 ? data : null
}

export type Kept = { id: string } | { status: number; error: string }

/** Keeps one photo; the caller has checked who sends it. */
export async function keepPhoto(request: Request, env: PhotosEnv): Promise<Kept> {
  if (!env.PHOTOS) return { status: 503, error: 'unavailable' }
  if (request.headers.get('Origin') !== new URL(request.url).origin) return { status: 403, error: 'origin' }
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data')) return { status: 415, error: 'type' }
  if (Number(request.headers.get('Content-Length')) > MAX_SIZE * 2) return { status: 413, error: 'size' }
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return { status: 400, error: 'form' }
  }
  const [big, small] = [await jpeg(form.get('big')), await jpeg(form.get('small'))]
  if (!big || !small) return { status: 400, error: 'photo' }
  const id = crypto.randomUUID().replaceAll('-', '')
  const options = { httpMetadata: { contentType: 'image/jpeg' } }
  try {
    await Promise.all([env.PHOTOS.put(`${id}.jpg`, big, options), env.PHOTOS.put(`${id}-k.jpg`, small, options)])
  } catch (e) {
    console.error('photo storage failed:', e instanceof Error ? e.message : 'unknown')
    return { status: 503, error: 'unavailable' }
  }
  return { id }
}

const MAX_VIDEO = 60_000_000

/** Keeps a video as it comes; the panel has checked that every browser can play it. Only ever served as a video. */
export async function keepVideo(request: Request, env: PhotosEnv): Promise<Kept> {
  if (!env.PHOTOS) return { status: 503, error: 'unavailable' }
  if (request.headers.get('Origin') !== new URL(request.url).origin) return { status: 403, error: 'origin' }
  if (request.headers.get('Content-Type') !== 'video/mp4') return { status: 415, error: 'type' }
  const size = Number(request.headers.get('Content-Length'))
  if (!request.body || !(size > 1000)) return { status: 400, error: 'video' }
  if (size > MAX_VIDEO) return { status: 413, error: 'size' }
  const id = crypto.randomUUID().replaceAll('-', '')
  try {
    await env.PHOTOS.put(`${id}.mp4`, request.body, { httpMetadata: { contentType: 'video/mp4' } })
  } catch (e) {
    console.error('video storage failed:', e instanceof Error ? e.message : 'unknown')
    return { status: 503, error: 'unavailable' }
  }
  return { id }
}

const missing = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })

export async function photo(request: Request, env: PhotosEnv): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return missing(405)
  const name = /^\/api\/foto\/([0-9a-f]{32}(?:-k)?\.jpg)$/.exec(new URL(request.url).pathname)?.[1]
  if (!name) return missing(404)
  if (!env.PHOTOS) return missing(503)
  try {
    const found = await env.PHOTOS.get(name)
    if (!found) return missing(404)
    return new Response(found.body, {
      headers: {
        'Content-Type': 'image/jpeg',
        'X-Content-Type-Options': 'nosniff',
        // A name always means the same picture, and a wrong answer above is never kept.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (e) {
    console.error('photo storage failed:', e instanceof Error ? e.message : 'unknown')
    return missing(503)
  }
}

/** iPhones ask for a video piece by piece and play nothing without a proper answer to that. */
export async function video(request: Request, env: PhotosEnv): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return missing(405)
  const name = /^\/api\/video\/([0-9a-f]{32}\.mp4)$/.exec(new URL(request.url).pathname)?.[1]
  if (!name) return missing(404)
  if (!env.PHOTOS) return missing(503)
  try {
    const found = await env.PHOTOS.get(name, { range: request.headers.has('If-Range') ? undefined : request.headers })
    if (!found) return missing(404)
    const headers = new Headers({
      'Content-Type': 'video/mp4',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    })
    const { size = 0, range } = found
    if (request.headers.has('Range') && range?.offset !== undefined && range.length) {
      headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`)
      headers.set('Content-Length', String(range.length))
      return new Response(found.body, { status: 206, headers })
    }
    if (size) headers.set('Content-Length', String(size))
    return new Response(found.body, { headers })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'unknown'
    // Asked for a piece past the end.
    if (message.endsWith('(10039)')) return missing(416)
    console.error('video storage failed:', message)
    return missing(503)
  }
}
