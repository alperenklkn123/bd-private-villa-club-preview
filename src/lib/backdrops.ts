/**
 * Soft, pre-blurred sea photographs behind each page (public/media/bg).
 * Photos: Unsplash (free licence), picked for the coast around Kalkan; they set
 * the mood only and are never captioned as a specific place.
 */
const file = (name: string) => `${import.meta.env.BASE_URL}media/bg/${name}.jpg`

const BY_SECTION: [prefix: string, name: string][] = [
  ['/villalar', 'kalkan-koy'],
  ['/paketler', 'turkuaz'],
  ['/nasil-calisir', 'koy'],
  ['/bilgi-talebi', 'aksam'],
  ['/uye', 'ufuk'],
]

export function backdropFor(path: string): string {
  if (path === '/') return file('gun-batimi')
  const hit = BY_SECTION.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`))
  return file(hit ? hit[1] : 'aksam')
}
