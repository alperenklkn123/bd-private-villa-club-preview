import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { emptyCollection, newDraft } from '../src/data/collection.ts'
import { contactDefaults } from '../src/data/contact.ts'
import { parseOccupancy } from '../src/data/occupancy.ts'
import { villaFacts } from '../src/data/villas.ts'
import { adminEmail } from './access.ts'
import worker, { type Env } from './index.ts'
import type { Database } from './store.ts'

const TEAM = 'https://kulup.cloudflareaccess.com'
const AUD = 'panel-aud'
const SITE = 'https://site.test'
const EDITOR = 'yonetici@example.com'

const { publicKey, privateKey } = await generateKeyPair('RS256')
const other = await generateKeyPair('RS256')
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256' }] }
const keys = createLocalJWKSet(jwks)

interface Claims { aud?: string; iss?: string; exp?: string | number; email?: string | null; key?: CryptoKey }
const token = (c: Claims = {}) => {
  const jwt = new SignJWT(c.email === null ? {} : { email: c.email ?? EDITOR })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuedAt()
    .setIssuer(c.iss ?? TEAM)
    .setAudience(c.aud ?? AUD)
    .setExpirationTime(c.exp ?? '1h')
  return jwt.sign(c.key ?? privateKey)
}

/** The real SQL on a real SQLite, behind the few D1 calls the Worker makes. */
function d1(): Database {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../migrations/0001_revisions.sql', import.meta.url), 'utf8'))
  return {
    prepare(sql) {
      const st = db.prepare(sql)
      let args: (string | number | null)[] = []
      const self = {
        bind(...a: (string | number | null)[]) { args = a; return self },
        async all<T>() { return { results: st.all(...args) as T[] } },
        async first<T>() { return (st.get(...args) as T | undefined) ?? null },
        async run() { return { meta: { changes: Number(st.run(...args).changes) } } },
      }
      return self
    },
  }
}

let env: Env
beforeEach(() => {
  // The Worker fetches the login keys from Cloudflare: answer with the test key.
  globalThis.fetch = async (url) => {
    assert.equal(String(url instanceof Request ? url.url : url), `${TEAM}/cdn-cgi/access/certs`)
    return Response.json(jwks)
  }
  env = {
    EMAIL: { send: async () => ({ messageId: '1' }) },
    FORM_LIMIT: { limit: async () => ({ success: true }) },
    DB: d1(),
    ACCESS_TEAM: TEAM,
    ACCESS_AUD: AUD,
  }
})

interface Call { method?: string; body?: unknown; jwt?: string | null; origin?: string | null; type?: string }
async function call(path: string, o: Call = {}) {
  const headers = new Headers()
  const jwt = o.jwt === undefined ? await token() : o.jwt
  if (jwt) headers.set('Cf-Access-Jwt-Assertion', jwt)
  if (o.origin !== null) headers.set('Origin', o.origin ?? SITE)
  if (o.body !== undefined) headers.set('Content-Type', o.type ?? 'application/json')
  const body = o.body === undefined ? undefined : typeof o.body === 'string' ? o.body : JSON.stringify(o.body)
  const res = await worker.fetch(new Request(SITE + path, { method: o.method ?? 'GET', headers, body }), env)
  return { status: res.status, json: await res.json() as Record<string, any>, headers: res.headers }
}
const week = (villa: string, start: string, end: string) => ({ [villa]: [{ start, end }] })
const put = (base: number, value: unknown, o: Call = {}) => call('/admin/api/content/occupancy', { method: 'PUT', body: { base, value }, ...o })

test('occupancy: good stays are kept, in order', () => {
  assert.deepEqual(
    parseOccupancy({ '101': [{ start: '2027-07-03', end: '2027-07-10' }, { start: '2027-06-26', end: '2027-07-03' }] })?.['101'],
    [{ start: '2027-06-26', end: '2027-07-03' }, { start: '2027-07-03', end: '2027-07-10' }],
  )
  assert.deepEqual(Object.keys(parseOccupancy({})!), ['101', '102', '103', '104', '105'])
})

test('occupancy: anything doubtful is refused as a whole', () => {
  const bad: unknown[] = [
    null, [], 'x', { 'abc': [] }, { '99': [] }, { '101': {} }, { '101': [null] },
    week('101', '2027-02-30', '2027-03-05'),
    week('101', '2027-6-1', '2027-06-08'),
    week('101', '2027-06-08', '2027-06-01'),
    week('101', '2027-06-01', '2027-06-01'),
    week('101', '2027-06-01', '2029-06-01'),
    { '101': [{ start: '2027-06-01', end: '2027-06-08' }, { start: '2027-06-07', end: '2027-06-14' }] },
    { '101': [{ start: '2027-06-01', end: '2027-06-08', guest: 'Ayşe' }] },
  ]
  for (const v of bad) assert.equal(parseOccupancy(v), null, JSON.stringify(v))
})

test('login: only a valid, current token for this panel opens it', async () => {
  const ask = (jwt: string | null, e: Partial<Env> = {}) =>
    adminEmail(new Request(SITE, { headers: jwt ? { 'Cf-Access-Jwt-Assertion': jwt } : {} }), { ...env, ...e }, keys)
  assert.equal(await ask(await token()), EDITOR)
  assert.equal(await ask(await token({ email: 'Yonetici@Example.com' })), EDITOR)
  assert.equal(await ask(null), null)
  assert.equal(await ask('abc'), null)
  assert.equal(await ask(await token({ aud: 'baska-uygulama' })), null)
  assert.equal(await ask(await token({ iss: 'https://baska.cloudflareaccess.com' })), null)
  assert.equal(await ask(await token({ exp: Math.floor(Date.now() / 1000) - 3600 })), null)
  assert.equal(await ask(await token({ key: other.privateKey })), null)
  assert.equal(await ask(await token({ email: null })), null)
  // Missing settings must close the door, never open it.
  assert.equal(await ask(await token(), { ACCESS_AUD: '' }), null)
  assert.equal(await ask(await token(), { ACCESS_AUD: undefined }), null)
  assert.equal(await ask(await token(), { ACCESS_TEAM: undefined }), null)
})

test('every panel address is closed without a login', async () => {
  for (const [path, method] of [['me', 'GET'], ['content', 'GET'], ['content/occupancy', 'PUT'], ['history/occupancy', 'GET'], ['restore/occupancy', 'POST'], ['yok', 'GET']]) {
    const { status, json } = await call(`/admin/api/${path}`, { method, jwt: null, body: method === 'GET' ? undefined : {} })
    assert.equal(status, 403, path)
    assert.deepEqual(json, { ok: false, error: 'login' })
  }
  assert.equal((await call('/admin/api/me')).json.email, EDITOR)
})

test('a saved change is on the site at once, without who saved it', async () => {
  assert.deepEqual((await call('/api/content', { jwt: null })).json, { ok: true, content: {} })
  const saved = await put(0, week('101', '2027-06-19', '2027-06-26'))
  assert.equal(saved.status, 200)
  assert.equal(saved.json.version, 1)
  const site = await call('/api/content', { jwt: null })
  assert.deepEqual(site.json.content.occupancy['101'], [{ start: '2027-06-19', end: '2027-06-26' }])
  assert.ok(!JSON.stringify(site.json).includes('@'))
  assert.equal(site.headers.get('Cache-Control'), 'no-store')
})

test('two people saving at once: the second is told, the first is kept', async () => {
  const a = week('101', '2027-06-19', '2027-06-26')
  const results = await Promise.all([put(0, a), put(0, week('102', '2027-06-19', '2027-06-26'))])
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409])
  assert.equal(results.find((r) => r.status === 409)!.json.error, 'conflict')
  assert.equal((await put(7, a)).status, 409)
  assert.equal((await call('/admin/api/content')).json.content.occupancy.version, 1)
})

test('undo brings an old version back and loses nothing', async () => {
  await put(0, week('101', '2027-06-19', '2027-06-26'))
  await put(1, {})
  const back = await call('/admin/api/restore/occupancy', { method: 'POST', body: { base: 2, version: 1 } })
  assert.equal(back.status, 200)
  assert.equal((await call('/api/content')).json.content.occupancy['101'].length, 1)
  const { json } = await call('/admin/api/history/occupancy')
  assert.deepEqual(json.history.map((h: any) => [h.version, h.restoredFrom, h.by]), [[3, 1, EDITOR], [2, null, EDITOR], [1, null, EDITOR]])
  assert.equal((await call('/admin/api/restore/occupancy', { method: 'POST', body: { base: 3, version: 99 } })).status, 404)
})

test('villa and contact details are checked and tidied before they are saved', async () => {
  const save = (section: string, value: unknown) => call(`/admin/api/content/${section}`, { method: 'PUT', body: { base: 0, value } })
  assert.equal((await save('villas', { '101': { bedrooms: 0 } })).json.error, 'value')
  assert.equal((await save('contact', { ...contactDefaults, phone: '12' })).json.error, 'value')
  assert.equal((await save('contact', { ...contactDefaults, phone: '0532 123 45 67' })).status, 200)
  assert.equal((await save('villas', { '101': { ...villaFacts['101'], bathrooms: 2 } })).status, 200)
  const { content } = (await call('/api/content', { jwt: null })).json
  assert.equal(content.contact.phone, '905321234567')
  assert.equal(content.villas['101'].bathrooms, 2)
  assert.equal((await call('/admin/api/history/contact')).json.history[0].value.phone, '905321234567')
})

test('changed texts reach the site; script in one stays plain text', async () => {
  const save = (base: number, value: unknown) => call('/admin/api/content/texts', { method: 'PUT', body: { base, value } })
  assert.equal((await save(0, { tr: { 'home.heroSub': '' } })).json.error, 'value')
  assert.equal((await save(0, { tr: { 'home.heroSub': '<b>Yeni</b>\nyazı' } })).status, 200)
  assert.deepEqual((await call('/api/content', { jwt: null })).json.content.texts, { tr: { 'home.heroSub': '<b>Yeni</b> yazı' } })
})

test('a villa still being added is not told to visitors', async () => {
  const villa = newDraft(emptyCollection)
  assert.equal((await call('/admin/api/content/draft', { method: 'PUT', body: { base: 0, value: { villa } } })).status, 200)
  assert.deepEqual((await call('/admin/api/content')).json.content.draft.value, { villa })
  assert.deepEqual((await call('/api/content', { jwt: null })).json.content, {})
})

test('photos are taken only from someone signed in', async () => {
  assert.equal((await call('/admin/api/photos', { method: 'POST', body: {}, jwt: null })).json.error, 'login')
  assert.equal((await call('/admin/api/photos')).status, 405)
  assert.equal((await call('/admin/api/photos', { method: 'POST', body: {} })).status, 503)
})

test('wrong data and requests from elsewhere change nothing', async () => {
  const ok = week('101', '2027-06-19', '2027-06-26')
  assert.equal((await put(0, week('101', '2027-02-30', '2027-03-05'))).json.error, 'value')
  assert.equal((await put(-1, ok)).status, 400)
  assert.equal((await put(0, ok, { origin: 'https://kotu.test' })).status, 403)
  assert.equal((await put(0, ok, { origin: null })).status, 403)
  assert.equal((await put(0, ok, { type: 'text/plain' })).status, 415)
  assert.equal((await put(0, ok, { body: '{' })).status, 400)
  assert.equal((await put(0, ok, { body: 'x'.repeat(300_000) })).status, 413)
  for (const s of ['yok', 'constructor', '__proto__']) assert.equal((await call(`/admin/api/content/${s}`, { method: 'PUT', body: { base: 0, value: {} } })).status, 404, s)
  assert.equal((await call('/admin/api/content/occupancy', { method: 'DELETE' })).status, 405)
  assert.deepEqual((await call('/api/content')).json.content, {})
})

test('a broken or missing database is reported, never shown as "all free"', async () => {
  const error = console.error
  console.error = () => {}
  try {
    env.DB = { prepare() { throw new Error('D1 down') } }
    assert.equal((await call('/api/content', { jwt: null })).status, 503)
    assert.equal((await put(0, {})).status, 503)
    env.DB = undefined
    assert.equal((await call('/api/content', { jwt: null })).status, 503)
  } finally {
    console.error = error
  }
})

test('an enquiry names the package as it is on the site now, also without the database', async () => {
  const sent: string[] = []
  env.EMAIL = { send: async (m) => { sent.push(m.text); return { messageId: '1' } } }
  const saved = await call('/admin/api/content/packages', { method: 'PUT', body: { base: 0, value: [{ id: 'paket-1', name: 'Platin', weeksPerYear: 5, termYears: 5, priority: false }] } })
  assert.equal(saved.status, 200)
  const ask = (pkg: string) => call('/api/inquiry', { method: 'POST', jwt: null, body: { name: 'Ayşe', phone: '+90 555 000 00 00', email: 'a@example.com', pkg, message: '', consent: true, lang: 'tr', took: 9000, trap: '' } })
  await ask('paket-1')
  env.DB = { prepare() { throw new Error('kapalı') } }
  assert.equal((await ask('gold')).status, 200)
  assert.deepEqual(sent.map((t) => /Paket: (.*)/.exec(t)?.[1]), ['Platin', 'Gold'])
})

test('translations and videos are only for someone signed in', async () => {
  for (const path of ['translate', 'videos']) {
    const closed = await call(`/admin/api/${path}`, { method: 'POST', body: {}, jwt: null })
    assert.deepEqual([closed.status, closed.json.error], [403, 'login'])
    assert.equal((await call(`/admin/api/${path}`)).status, 405)
  }
  assert.equal((await call('/admin/api/translate', { method: 'POST', body: { texts: { 'home.heroSub': 'x' } }, origin: 'https://baska.test' })).status, 403)
})
