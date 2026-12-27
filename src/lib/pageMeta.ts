import type { Dict } from '../i18n/tr'
import type { Lang } from '../i18n/lang'
import { privacy } from '../data/privacy'
import { villas } from '../data/villas'

/** Every public page. The build writes an HTML file and a sitemap line for each. */
export const PAGES = [
  '/',
  '/villalar',
  ...villas.map((v) => `/villalar/${v.id}`),
  '/paketler',
  '/nasil-calisir',
  '/bilgi-talebi',
  '/kvkk',
]

const SITE = 'BD Private Villa Club'
const withSite = (title: string) => `${title} · ${SITE}`

export interface PageMeta {
  title: string
  description: string
}

/**
 * What search engines and link previews show for a page; null for an unknown one.
 * Also runs at build time (vite.config.ts), so nothing here may need a browser.
 */
export function pageMeta(path: string, lang: Lang, t: Dict): PageMeta | null {
  const villa = villas.find((v) => path === `/villalar/${v.id}`)
  if (villa) {
    const place = t.destinations[villa.destinationId as keyof typeof t.destinations]
    return { title: withSite(`${t.common.villaName(villa.id)} · ${place}`), description: t.villas.about[villa.id] }
  }
  switch (path) {
    case '/':
      return { title: `${SITE} — ${t.brand.slogan}`, description: t.meta.home }
    case '/villalar':
      return { title: withSite(t.nav.villas), description: t.villas.intro }
    case '/paketler':
      return { title: withSite(t.nav.packages), description: t.packages.intro }
    case '/nasil-calisir':
      return { title: withSite(t.nav.how), description: t.how.intro }
    case '/bilgi-talebi':
      return { title: withSite(t.nav.inquiry), description: t.inquiry.introForm }
    case '/kvkk':
      return { title: withSite(privacy[lang].title), description: privacy[lang].intro }
  }
  return null
}

export const notFoundTitle = withSite('404')
