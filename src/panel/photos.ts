import { uploadPhoto, type Reason } from './api'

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

/** Makes a photo ready for the site and uploads it: its new id, or why it didn't work. */
export async function addPhoto(file: File): Promise<{ id: string } | { why: string; again?: boolean }> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    if (Math.max(img.naturalWidth, img.naturalHeight) < MIN_SIDE) return { why: 'Çok küçük, sitede bulanık durur.' }
    const [big, small] = [await draw(img, BIG), await draw(img, SMALL)]
    if (!big || !small) return { why: WHY.value }
    const res = await uploadPhoto(big, small)
    return res.ok ? { id: res.data } : { why: WHY[res.reason], again: res.reason !== 'value' }
  } catch {
    return { why: 'Açılamadı. JPG ya da PNG olarak deneyin.' }
  } finally {
    URL.revokeObjectURL(url)
  }
}
