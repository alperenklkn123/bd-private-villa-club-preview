/**
 * The server code of the site. The enquiry form becomes an email to the club's own
 * mailbox and is not stored; the panel's content is in panel.ts, its photos in photos.ts,
 * the pages of villas added there in pages.ts. Every other address is a static file.
 */
import { packages, parsePackages, type MembershipPackage } from '../src/data/packages.ts'
import { LANGS } from '../src/i18n/lang.ts'
import { sitemap, villaPage, type PagesEnv } from './pages.ts'
import { panel, publicContent, type PanelEnv } from './panel.ts'
import { photo, video } from './photos.ts'
import { latest } from './store.ts'

const TO = 'info@bdprivatevillaclub.com'
// Not a mailbox: replies go to the visitor (replyTo), bounces to Cloudflare.
const FROM = { email: 'form@bdprivatevillaclub.com', name: 'Bilgi Talebi Formu' }

const MAX_BODY = 10_000
/** Faster than anyone types: a script. */
const MIN_FILL_MS = 2_000

export interface Env extends PanelEnv, PagesEnv {
  EMAIL: {
    send(message: {
      to: string
      from: { email: string; name: string }
      replyTo: { email: string; name: string }
      subject: string
      text: string
    }): Promise<{ messageId: string }>
  }
  FORM_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const reply = (status: number, error?: string) =>
  Response.json(error ? { ok: false, error } : { ok: true }, { status, headers: { 'Cache-Control': 'no-store' } })

/** One line, no control characters: safe in a subject or a name. */
const line = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').trim().slice(0, max) : ''

/** Keeps line breaks, drops other control characters. */
const multiline = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, '').trim().slice(0, max) : ''

/** The packages as they are on the site now. An enquiry must arrive even when the database doesn't answer. */
async function currentPackages(env: Env): Promise<MembershipPackage[]> {
  if (!env.DB) return packages
  try {
    const { packages: saved } = await latest(env.DB)
    return (saved && parsePackages(saved.value)) ?? packages
  } catch {
    return packages
  }
}

async function inquiry(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return reply(405, 'method')
  // Only our own pages may post here.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, 'origin')
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, 'type')

  const { success } = await env.FORM_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' })
  if (!success) return reply(429, 'busy')

  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply(413, 'size')
  const raw = await request.text()
  if (raw.length > MAX_BODY) return reply(413, 'size')
  let body: Record<string, unknown>
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return reply(400, 'json')
    body = parsed as Record<string, unknown>
  } catch {
    return reply(400, 'json')
  }

  // A field people never see was filled in, or the form was sent in an instant.
  if (body.trap || typeof body.took !== 'number' || body.took < MIN_FILL_MS) return reply(400, 'bot')

  const name = line(body.name, 100)
  const phone = line(body.phone, 40)
  const email = line(body.email, 200)
  const message = multiline(body.message, 3000)
  if (!name || phone.replace(/\D/g, '').length < 7 || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email) || body.consent !== true) {
    return reply(400, 'fields')
  }
  const pkg = (await currentPackages(env)).find((p) => p.id === body.pkg)?.name ?? 'Henüz karar vermedi'
  const lang = LANGS.find((l) => l.lang === body.lang)?.name ?? 'Türkçe'
  const at = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'long', timeStyle: 'short' })

  try {
    await env.EMAIL.send({
      to: TO,
      from: FROM,
      replyTo: { email, name },
      subject: `Bilgi talebi: ${name}`,
      text: [
        'Web sitesinden yeni bir bilgi talebi geldi.',
        '',
        `Ad soyad: ${name}`,
        `Telefon: ${phone}`,
        `E-posta: ${email}`,
        `Paket: ${pkg}`,
        `Sitedeki dil: ${lang}`,
        '',
        'Mesaj:',
        message || '(boş)',
        '',
        '--',
        `Gönderim: ${at}`,
        'Aydınlatma metnini okuduğunu işaretledi.',
        'Bu e-postayı yanıtlarsanız cevabınız doğrudan ziyaretçiye gider.',
      ].join('\n'),
    })
  } catch (e) {
    // The visitor is told to call instead. No personal data in the log.
    console.error('inquiry email failed:', e instanceof Error && 'code' in e ? e.code : 'unknown')
    return reply(502, 'send')
  }
  return reply(200)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/inquiry') return inquiry(request, env)
    if (pathname === '/api/content') return publicContent(request, env)
    if (pathname.startsWith('/api/foto/')) return photo(request, env)
    if (pathname.startsWith('/api/video/')) return video(request, env)
    if (pathname.startsWith('/admin/api/')) return panel(request, env)
    if (pathname.startsWith('/villalar/')) return villaPage(request, env)
    if (pathname === '/sitemap.xml') return sitemap(request, env)
    return reply(404, 'not-found')
  },
}
