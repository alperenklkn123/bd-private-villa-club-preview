/**
 * The content the club edits in its panel: read by every visitor, written only
 * behind the login. The site's pages never pass through here, so they stay up
 * whatever happens to the panel or its database.
 */
import { parseCollection, parseDraft } from '../src/data/collection.ts'
import { parseContact } from '../src/data/contact.ts'
import { parseLists } from '../src/data/lists.ts'
import { parseOccupancy } from '../src/data/occupancy.ts'
import { parsePackages } from '../src/data/packages.ts'
import { parsePictures } from '../src/data/pictures.ts'
import { parseVillaFacts } from '../src/data/villas.ts'
import { parseTexts } from '../src/i18n/texts.ts'
import { adminEmail, type AccessEnv } from './access.ts'
import { keepPhoto, keepVideo, type PhotosEnv } from './photos.ts'
import { history, latest, revision, save, type Database } from './store.ts'
import { translate, type TranslateEnv } from './translate.ts'

export interface PanelEnv extends AccessEnv, PhotosEnv, TranslateEnv {
  /** Missing until the panel goes live. */
  DB?: Database
}

const MAX_BODY = 200_000

/** What can be edited, and the check each value must pass before it is saved. */
const sections = new Map<string, (value: unknown) => unknown>([
  ['occupancy', parseOccupancy],
  ['villas', parseVillaFacts],
  ['contact', parseContact],
  ['texts', parseTexts],
  ['collection', parseCollection],
  ['lists', parseLists],
  ['packages', parsePackages],
  ['pictures', parsePictures],
  ['draft', parseDraft],
])

const answer = (status: number, body: Record<string, unknown>) =>
  Response.json({ ok: status < 300, ...body }, { status, headers: { 'Cache-Control': 'no-store' } })
const refuse = (status: number, error: string) => answer(status, { error })

/** Says "unavailable" instead of failing without an answer. */
async function withDatabase(env: PanelEnv, work: (db: Database) => Promise<Response>): Promise<Response> {
  if (!env.DB) return refuse(503, 'unavailable')
  try {
    return await work(env.DB)
  } catch (e) {
    console.error('panel database failed:', e instanceof Error ? e.message : 'unknown')
    return refuse(503, 'unavailable')
  }
}

/** What visitors see: values only, not versions or who saved them, and not a villa still being added. */
export function publicContent(request: Request, env: PanelEnv): Promise<Response> | Response {
  if (request.method !== 'GET') return refuse(405, 'method')
  return withDatabase(env, async (db) => {
    const { draft: _, ...shown } = await latest(db)
    return answer(200, { content: Object.fromEntries(Object.entries(shown).map(([k, c]) => [k, c.value])) })
  })
}

type Body = { fields: Record<string, unknown> } | { refused: Response }

async function readBody(request: Request): Promise<Body> {
  // A page on another site must not be able to save with the editor's login.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return { refused: refuse(403, 'origin') }
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return { refused: refuse(415, 'type') }
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return { refused: refuse(413, 'size') }
  const raw = await request.text()
  if (raw.length > MAX_BODY) return { refused: refuse(413, 'size') }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === 'object' && parsed !== null) return { fields: parsed as Record<string, unknown> }
  } catch {
    // Answered below.
  }
  return { refused: refuse(400, 'json') }
}

const isVersion = (v: unknown, min: number): v is number => Number.isSafeInteger(v) && (v as number) >= min

export async function panel(request: Request, env: PanelEnv): Promise<Response> {
  // First of all, whatever the address: nothing here answers a stranger.
  const by = await adminEmail(request, env)
  if (!by) return refuse(403, 'login')

  const [action, section, ...rest] = new URL(request.url).pathname.slice('/admin/api/'.length).split('/')
  const { method } = request
  if (action === 'me' && section === undefined) return method === 'GET' ? answer(200, { email: by }) : refuse(405, 'method')
  if ((action === 'photos' || action === 'videos') && section === undefined) {
    if (method !== 'POST') return refuse(405, 'method')
    const kept = await (action === 'photos' ? keepPhoto : keepVideo)(request, env)
    return 'id' in kept ? answer(200, { id: kept.id }) : refuse(kept.status, kept.error)
  }
  if (action === 'translate' && section === undefined) {
    if (method !== 'POST') return refuse(405, 'method')
    const body = await readBody(request)
    if ('refused' in body) return body.refused
    const done = await translate(body.fields.texts, env)
    return 'texts' in done ? answer(200, { texts: done.texts }) : refuse(done.status, done.error)
  }
  if (action === 'content' && section === undefined) {
    if (method !== 'GET') return refuse(405, 'method')
    return withDatabase(env, async (db) => answer(200, { content: await latest(db) }))
  }

  const check = section === undefined || rest.length ? undefined : sections.get(section)
  if (!check || section === undefined) return refuse(404, 'not-found')

  if (action === 'history') {
    if (method !== 'GET') return refuse(405, 'method')
    return withDatabase(env, async (db) => answer(200, { history: await history(db, section) }))
  }

  const wanted = action === 'content' ? 'PUT' : action === 'restore' ? 'POST' : null
  if (!wanted) return refuse(404, 'not-found')
  if (method !== wanted) return refuse(405, 'method')
  const body = await readBody(request)
  if ('refused' in body) return body.refused
  const { base, version, value } = body.fields
  if (!isVersion(base, 0)) return refuse(400, 'base')

  return withDatabase(env, async (db) => {
    let next = value
    let restoredFrom: number | undefined
    if (action === 'restore') {
      if (!isVersion(version, 1)) return refuse(400, 'version')
      restoredFrom = version
      next = await revision(db, section, version)
      if (next === null) return refuse(404, 'version')
    }
    // An old value is checked again: the rules may have changed since.
    const checked = check(next)
    if (checked === null) return refuse(400, 'value')
    const saved = await save(db, { section, base, value: checked, by, restoredFrom })
    return saved === null ? refuse(409, 'conflict') : answer(200, { version: saved, value: checked })
  })
}
