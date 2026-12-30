import { uploadPhoto, uploadVideo, type Reason } from './api'

/** Below this a photo looks blurred on the site. */
const MIN_SIDE = 900
const BIG = 1600
const SMALL = 720

/** A photo drawn again at the given size. This also leaves out where and with what it was taken. */
function draw(img: HTMLImageElement, longest: number): Promise<Blob | null> {
  const scale = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * scale)
  canvas.height = Math.round(img.naturalHeight * scale)
  const pen = canvas.getContext('2d')
  if (!pen) return Promise.resolve(null)
  // See-through pictures would turn black.
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.84))
}

const WHY: Record<Reason, string> = {
  login: 'Oturumunuz kapanmış. Yeni sekmede girip yeniden deneyin.',
  value: 'Bu dosya fotoğraf olarak açılamadı.',
  conflict: 'Yüklenemedi.',
  down: 'Yüklenemedi. İnternetinizi kontrol edin.',
}

/** Makes a photo ready for the site and uploads it: its new id, or why it didn't work. Photos over a whole page are kept larger. */
export async function addPhoto(file: Blob, big = BIG): Promise<{ id: string } | { why: string; again?: boolean }> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    if (Math.max(img.naturalWidth, img.naturalHeight) < MIN_SIDE) return { why: 'Çok küçük, sitede bulanık durur.' }
    const [large, small] = [await draw(img, big), await draw(img, SMALL)]
    if (!large || !small) return { why: WHY.value }
    const res = await uploadPhoto(large, small)
    return res.ok ? { id: res.data } : { why: WHY[res.reason], again: res.reason !== 'value' }
  } catch {
    return { why: 'Açılamadı. JPG ya da PNG olarak deneyin.' }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const PAGE_WIDE = 2200
const MAX_VIDEO = 60_000_000

/** Every browser plays H.264 ("avc1"); an iPhone's usual format stays black on many computers. */
async function playsEverywhere(file: File): Promise<boolean> {
  const step = 4_000_000
  for (let at = 0; at < file.size; at += step) {
    const bytes = new Uint8Array(await file.slice(at, at + step + 3).arrayBuffer())
    for (let i = bytes.indexOf(0x61); i >= 0; i = bytes.indexOf(0x61, i + 1)) {
      if (bytes[i + 1] === 0x76 && bytes[i + 2] === 0x63 && bytes[i + 3] === 0x31) return true
    }
  }
  return false
}

const event = (el: HTMLElement, name: string) => new Promise<void>((done, fail) => {
  const timer = window.setTimeout(() => fail(new Error(name)), 15_000)
  el.addEventListener(name, () => { window.clearTimeout(timer); done() }, { once: true })
  el.addEventListener('error', () => { window.clearTimeout(timer); fail(new Error('error')) }, { once: true })
})

/** Uploads a video with its first picture, which is seen until it plays. */
export async function addVideo(file: File): Promise<{ photo: string; video: string } | { why: string }> {
  if (file.size > MAX_VIDEO) return { why: 'Video çok büyük. En fazla 60 MB olabilir, 10–20 saniyelik bir video en iyisidir.' }
  if (!(await playsEverywhere(file))) return { why: 'Bu video her bilgisayarda açılmaz. iPhone’da Ayarlar, Kamera, Biçimler’den “En Uyumlu”yu seçip yeniden çekin.' }
  const url = URL.createObjectURL(file)
  try {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    const ready = event(video, 'loadeddata')
    video.src = url
    await ready
    if (Math.max(video.videoWidth, video.videoHeight) < 1200) return { why: 'Videonun görüntüsü çok küçük, sitede bulanık durur.' }
    const there = event(video, 'seeked')
    video.currentTime = Math.min(0.1, video.duration / 2)
    await there
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    const picture = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9))
    if (!picture) return { why: 'Bu video açılamadı. Başka bir video deneyin.' }
    const photo = await addPhoto(picture, PAGE_WIDE)
    if (!('id' in photo)) return photo
    const res = await uploadVideo(file)
    return res.ok ? { photo: photo.id, video: res.data } : { why: res.reason === 'login' ? WHY.login : 'Video yüklenemedi. İnternetinizi kontrol edin.' }
  } catch {
    return { why: 'Bu video açılamadı. MP4 olarak deneyin.' }
  } finally {
    URL.revokeObjectURL(url)
  }
}
