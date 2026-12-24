import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker, { type Env } from './index.ts'

type Mail = Parameters<Env['EMAIL']['send']>[0]
const good = { name: 'Ayşe Yılmaz', phone: '+90 555 000 00 00', email: 'ayse@example.com', pkg: 'gold', message: 'Merhaba\nVilla 102', consent: true, lang: 'de', took: 9000, trap: '' }

async function post(body: unknown, o: { headers?: Record<string, string>; method?: string; path?: string; limited?: boolean; fail?: boolean } = {}) {
  const sent: Mail[] = []
  const env: Env = {
    EMAIL: {
      async send(m) {
        if (o.fail) throw Object.assign(new Error('x'), { code: 'E_DELIVERY_FAILED' })
        sent.push(m)
        return { messageId: '1' }
      },
    },
    FORM_LIMIT: { limit: async () => ({ success: !o.limited }) },
  }
  const method = o.method ?? 'POST'
  const res = await worker.fetch(
    new Request(`https://site.test${o.path ?? '/api/inquiry'}`, {
      method,
      headers: { Origin: 'https://site.test', 'Content-Type': 'application/json', ...o.headers },
      body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env,
  )
  return { status: res.status, json: await res.json(), sent }
}

test('a valid enquiry is mailed to the club and can be answered directly', async () => {
  const { status, json, sent } = await post(good)
  assert.equal(status, 200)
  assert.deepEqual(json, { ok: true })
  assert.equal(sent.length, 1)
  assert.equal(sent[0].to, 'info@bdprivatevillaclub.com')
  assert.deepEqual(sent[0].replyTo, { email: 'ayse@example.com', name: 'Ayşe Yılmaz' })
  assert.equal(sent[0].subject, 'Bilgi talebi: Ayşe Yılmaz')
  for (const part of ['+90 555 000 00 00', 'Paket: Gold', 'Sitedeki dil: Deutsch', 'Merhaba\nVilla 102']) assert.ok(sent[0].text.includes(part), part)
})

test('line breaks cannot sneak into the subject or the reply name', async () => {
  const { sent } = await post({ ...good, name: 'A\r\nBcc: x@example.com' })
  assert.equal(sent[0].subject, 'Bilgi talebi: A Bcc: x@example.com')
  assert.ok(!/[\r\n]/.test(sent[0].replyTo.name))
})

test('incomplete or wrong fields are refused', async () => {
  for (const bad of [{ name: ' ' }, { phone: '12' }, { email: 'a@b' }, { email: 'a@b.co, c@d.co' }, { consent: false }, { consent: 'true' }, { name: 5 }]) {
    const { status, sent } = await post({ ...good, ...bad })
    assert.equal(status, 400, JSON.stringify(bad))
    assert.equal(sent.length, 0)
  }
})

test('an unknown package is not repeated in the mail', async () => {
  const { sent } = await post({ ...good, pkg: 'evil' })
  assert.ok(sent[0].text.includes('Paket: Henüz karar vermedi'))
})

test('bots, other sites, floods and broken requests send nothing', async () => {
  const cases: [number, unknown, Parameters<typeof post>[1]?][] = [
    [400, { ...good, trap: 'x' }],
    [400, { ...good, took: 100 }],
    [400, { ...good, took: undefined }],
    [403, good, { headers: { Origin: 'https://other.test' } }],
    [415, good, { headers: { 'Content-Type': 'text/plain' } }],
    [429, good, { limited: true }],
    [413, { ...good, message: 'x'.repeat(20_000) }],
    [400, '{'],
    [400, 'null'],
    [405, good, { method: 'GET' }],
    [404, good, { path: '/api/other' }],
  ]
  for (const [want, body, o] of cases) {
    const { status, sent } = await post(body, o)
    assert.equal(status, want)
    assert.equal(sent.length, 0)
  }
})

test('a failed delivery is reported, never shown as success', async () => {
  const { status, json } = await post(good, { fail: true })
  assert.equal(status, 502)
  assert.deepEqual(json, { ok: false, error: 'send' })
})
