/**
 * Pages the build doesn't know: villas the club added in its panel, and the list for
 * search engines. Whatever goes wrong here, the visitor gets the built file.
 */
import { emptyCollection, parseCollection, shownVillas } from '../src/data/collection.ts'
import { packages } from '../src/data/packages.ts'
import { parseVillaFacts, villaFacts, villas as firstVillas, type Villa } from '../src/data/villas.ts'
import { dress, parseTexts } from '../src/i18n/texts.ts'
import { tr } from '../src/i18n/tr.ts'
import { pageHtml } from '../src/lib/pageHtml.ts'
import { pageMeta } from '../src/lib/pageMeta.ts'
import { latest, type Database } from './store.ts'

export interface PagesEnv {
  /** The built files. */
  ASSETS?: { fetch(request: Request | URL): Promise<Response> }
  DB?: Database
}

async function readSite(db: Database) {
  const now = await latest(db)
  const collection = (now.collection && parseCollection(now.collection.value)) ?? emptyCollection
  const facts = (now.villas && parseVillaFacts(now.villas.value)) ?? villaFacts
  const texts = (now.texts && parseTexts(now.texts.value)) ?? {}
  const villas = shownVillas(facts, collection)
  return { villas, t: dress(tr, 'tr', { collection, altered: true, villas, texts, lists: {}, packages }) }
}

/** A built file with other content: its own length and fingerprint no longer hold. */
function changed(file: Response, body: string, type: string): Response {
  const headers = new Headers(file.headers)
  for (const name of ['Content-Length', 'ETag', 'Last-Modified', 'Content-Encoding']) headers.delete(name)
  headers.set('Content-Type', type)
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
  return new Response(body, { status: 200, headers })
}

/** The real address, also on the trial site, as the built pages have it. */
const siteOf = (html: string) => /<link rel="canonical" href="(https:\/\/[^/"]+)\//.exec(html)?.[1]

export async function villaPage(request: Request, env: PagesEnv): Promise<Response> {
  if (!env.ASSETS) return new Response(null, { status: 404 })
  const url = new URL(request.url)
  const id = /^\/villalar\/(\d+)\/?$/.exec(url.pathname)?.[1]
  const file = () => env.ASSETS!.fetch(request)
  if (!id || !env.DB || (request.method !== 'GET' && request.method !== 'HEAD')) return file()
  try {
    const { villas, t } = await readSite(env.DB)
    const built = firstVillas.some((v) => v.id === id)
    if (!villas.some((v) => v.id === id)) {
      // Hidden, or never there: the "page not found" page.
      return built ? await env.ASSETS.fetch(new URL('/villalar/yok', url)) : await file()
    }
    if (built) return await file()
    const shell = await env.ASSETS.fetch(new URL('/', url))
    const html = await shell.text()
    const site = siteOf(html)
    const meta = pageMeta(`/villalar/${id}`, 'tr', t, villas)
    if (!shell.ok || !site || !meta) return await file()
    return changed(shell, pageHtml(html, { ...meta, address: `${site}/villalar/${id}` }), 'text/html; charset=utf-8')
  } catch (e) {
    console.error('villa page failed:', e instanceof Error ? e.message : 'unknown')
    return file()
  }
}

const line = (site: string, v: Villa) => `  <url><loc>${site}/villalar/${v.id}</loc></url>\n`

export async function sitemap(request: Request, env: PagesEnv): Promise<Response> {
  if (!env.ASSETS) return new Response(null, { status: 404 })
  if (!env.DB || request.method !== 'GET') return env.ASSETS.fetch(request)
  try {
    const { villas } = await readSite(env.DB)
    // Asked for afresh, without the visitor's "only if it changed".
    const file = await env.ASSETS.fetch(new URL(request.url))
    let xml = await file.text()
    const site = /<loc>(https:\/\/[^/<]+)\//.exec(xml)?.[1]
    if (!file.ok || !site) return await env.ASSETS.fetch(request)
    for (const v of firstVillas) if (!villas.some((s) => s.id === v.id)) xml = xml.replace(line(site, v), '')
    const added = villas.filter((v) => !firstVillas.some((f) => f.id === v.id))
    xml = xml.replace('</urlset>', `${added.map((v) => line(site, v)).join('')}</urlset>`)
    return changed(file, xml, 'application/xml')
  } catch (e) {
    console.error('sitemap failed:', e instanceof Error ? e.message : 'unknown')
    return env.ASSETS.fetch(request)
  }
}
