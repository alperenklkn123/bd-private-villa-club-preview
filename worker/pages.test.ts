import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { emptyCollection, newDraft, withDraft } from '../src/data/collection.ts'
import { pageHtml } from '../src/lib/pageHtml.ts'
import { sitemap, villaPage, type PagesEnv } from './pages.ts'
import { keepPhoto, photo, type PhotoStore } from './photos.ts'
import type { Database } from './store.ts'

const SITE = 'https://site.test'
const shell = pageHtml(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), { title: 'Ana', description: 'Ana sayfa', address: 'https://gercek.test/' })
const list = `<urlset>\n${[101, 102, 103, 104, 105].map((n) => `  <url><loc>https://gercek.test/villalar/${n}</loc></url>\n`).join('')}</urlset>\n`

/** The built files, as Cloudflare serves them. */
const ASSETS = {
  async fetch(r: Request | URL) {
    const { pathname } = new URL(r instanceof URL ? r : r.url)
    if (pathname === '/') return new Response(shell, { headers: { ETag: '"a"', 'X-Frame-Options': 'SAMEORIGIN' } })
    if (pathname === '/sitemap.xml') return new Response(list)
    if (/^\/villalar\/10[1-5]$/.test(pathname)) return new Response(`dosya ${pathname}`)
    return new Response('404 sayfası', { status: 404 })
  },
}
const c = withDraft(emptyCollection, {
  ...newDraft(emptyCollection), place: 'greece', photos: [1, 2, 3].map((n) => String(n).padStart(32, '0')), about: 'Deniz <b>"kenarı"</b>', noMap: true,
})
const db = (collection: unknown): Database => ({
  prepare: () => {
    const self = {
      bind: () => self,
      all: async <T>() => ({ results: [{ section: 'collection', version: 1, value: JSON.stringify(collection) }] as T[] }),
      first: async () => null,
      run: async () => ({ meta: { changes: 0 } }),
    }
    return self
  },
})
const broken: Database = { prepare: () => { throw new Error('kapalı') } }
const get = async (path: string, env: PagesEnv, method = 'GET') => {
  const request = new Request(SITE + path, { method })
  const res = await (path === '/sitemap.xml' ? sitemap(request, env) : villaPage(request, env))
  return { status: res.status, text: await res.text(), headers: res.headers }
}

test('a villa added in the panel has a page of its own for search engines', async () => {
  const page = await get('/villalar/106', { ASSETS, DB: db(c) })
  assert.equal(page.status, 200)
  assert.match(page.text, /<title>Villa 106 · Yunanistan · BD Private Villa Club<\/title>/)
  assert.match(page.text, /name="description" content="Deniz &lt;b>&quot;kenarı&quot;&lt;\/b>"/)
  assert.match(page.text, /rel="canonical" href="https:\/\/gercek\.test\/villalar\/106"/)
  assert.equal(page.headers.get('ETag'), null)
  assert.equal(page.headers.get('X-Frame-Options'), 'SAMEORIGIN')
})

test('built villa pages stay as they are; hidden and unknown ones are not found', async () => {
  assert.equal((await get('/villalar/103', { ASSETS, DB: db(c) })).text, 'dosya /villalar/103')
  for (const path of ['/villalar/103', '/villalar/106']) assert.equal((await get(path, { ASSETS, DB: db({ ...c, hidden: ['103', '106'] }) })).status, 404)
  for (const path of ['/villalar/107', '/villalar/abc', '/villalar/106/x']) assert.equal((await get(path, { ASSETS, DB: db(c) })).status, 404)
})

test('a broken database or damaged content never takes a page down', async () => {
  for (const DB of [broken, undefined, db('x')]) {
    assert.equal((await get('/villalar/103', { ASSETS, DB })).text, 'dosya /villalar/103')
    assert.equal((await get('/villalar/106', { ASSETS, DB })).status, 404)
    assert.equal((await get('/sitemap.xml', { ASSETS, DB })).text, list)
  }
})

test('the list for search engines has the new villa and not the hidden one', async () => {
  const { text } = await get('/sitemap.xml', { ASSETS, DB: db({ ...c, hidden: ['103'] }) })
  assert.deepEqual([...text.matchAll(/villalar\/(\d+)/g)].map((m) => m[1]), ['101', '102', '104', '105', '106'])
  assert.match(text, /<\/urlset>\n$/)
})

const jpeg = (size = 600) => {
  const b = new Uint8Array(size)
  b.set([0xff, 0xd8, 0xff])
  b.set([0xff, 0xd9], size - 2)
  return new Blob([b], { type: 'image/jpeg' })
}
function store() {
  const files = new Map<string, ArrayBuffer>()
  const PHOTOS: PhotoStore = {
    put: async (key, value) => files.set(key, value),
    get: async (key) => (files.has(key) ? { body: new Blob([files.get(key)!]).stream() } : null),
  }
  return { files, PHOTOS }
}
const upload = (big: Blob | string, small: Blob | string, origin = SITE) => {
  const body = new FormData()
  body.set('big', big)
  body.set('small', small)
  return new Request(`${SITE}/admin/api/photos`, { method: 'POST', body, headers: { Origin: origin } })
}

test('an uploaded photo is kept in two sizes and served under its own name', async () => {
  const { files, PHOTOS } = store()
  const kept = await keepPhoto(upload(jpeg(2000), jpeg(700)), { PHOTOS })
  assert.ok('id' in kept)
  assert.deepEqual([...files.keys()].sort(), [`${kept.id}-k.jpg`, `${kept.id}.jpg`].sort())
  const res = await photo(new Request(`${SITE}/api/foto/${kept.id}-k.jpg`), { PHOTOS })
  assert.deepEqual([res.status, res.headers.get('Content-Type'), (await res.arrayBuffer()).byteLength], [200, 'image/jpeg', 700])
})

test('anything that is not a photo from the panel is refused', async () => {
  const { files, PHOTOS } = store()
  const html = new Blob(['<script>alert(1)</script>'.repeat(40)], { type: 'image/jpeg' })
  for (const [big, small] of [[html, jpeg()], [jpeg(), html], ['x', jpeg()], [jpeg(3_000_001), jpeg()], [jpeg(100), jpeg()]] as const) {
    assert.deepEqual(await keepPhoto(upload(big, small), { PHOTOS }), { status: 400, error: 'photo' })
  }
  assert.deepEqual(await keepPhoto(upload(jpeg(), jpeg(), 'https://baska.test'), { PHOTOS }), { status: 403, error: 'origin' })
  assert.deepEqual(await keepPhoto(upload(jpeg(), jpeg()), {}), { status: 503, error: 'unavailable' })
  assert.equal(files.size, 0)
})

test('a photo that is not there is never remembered as such', async () => {
  const { PHOTOS } = store()
  for (const name of [`${'0'.repeat(32)}.jpg`, 'x.jpg', `../${'0'.repeat(32)}.jpg`]) {
    const res = await photo(new Request(`${SITE}/api/foto/${name}`), { PHOTOS })
    assert.deepEqual([res.status, name.length < 40 ? res.headers.get('Cache-Control') : 'no-store'], [404, 'no-store'])
  }
  assert.equal((await photo(new Request(`${SITE}/api/foto/${'0'.repeat(32)}.jpg`), {})).status, 503)
})
