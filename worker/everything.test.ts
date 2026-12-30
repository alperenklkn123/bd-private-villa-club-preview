/** What the club changes beside villas: lists, packages, page photos, planned places, other languages. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyCollection, parseCollection, shownPlaces, shownVillas, type Collection } from '../src/data/collection.ts'
import { freeKey, itemOf, LIST_IDS, LISTS, parseLists } from '../src/data/lists.ts'
import { packages, parsePackages } from '../src/data/packages.ts'
import { parsePictures } from '../src/data/pictures.ts'
import { villaFacts } from '../src/data/villas.ts'
import { de } from '../src/i18n/de.ts'
import { en } from '../src/i18n/en.ts'
import { ru } from '../src/i18n/ru.ts'
import { dress, originals, parseTexts, type Site } from '../src/i18n/texts.ts'
import { tr, type Dict } from '../src/i18n/tr.ts'
import { describe, mentions } from '../src/panel/describe.ts'
import { parts, rewrite, standing, untranslated, withTranslations } from '../src/panel/languages.ts'
import { keepVideo, video, type PhotoStore } from './photos.ts'
import { translate } from './translate.ts'

const SITE = 'https://site.test'
const site = (o: Partial<Site> = {}): Site => {
  const collection = o.collection ?? emptyCollection
  return { collection, altered: false, villas: shownVillas(villaFacts, collection), texts: {}, lists: {}, packages, ...o }
}
const around = { collection: emptyCollection, packages }
const dicts = { tr, en, de, ru }

test('without a change of the club the site is exactly what is in the code', () => {
  for (const lang of ['tr', 'en', 'de', 'ru'] as const) assert.equal(dress(dicts[lang], lang, site()), dicts[lang])
})

test('lists: their sizes are the ones in every language', () => {
  for (const id of LIST_IDS) {
    for (const [lang, dict] of Object.entries(dicts)) {
      const items = id.split('.').reduce<unknown>((n, k) => (n as Record<string, unknown>)[k], dict) as unknown[]
      assert.equal(items.length, LISTS[id].size, `${id} ${lang}`)
    }
  }
})

test('lists: taken off, moved and added items show in that order; icons stay with their item', () => {
  const lists = { 'home.pillars': ['2', 'n1', '0'], 'how.faq': ['n1', '9'], 'how.faq.9.a': ['1', '0'] }
  const texts = { tr: { 'home.pillars.n1.title': 'Yeni', 'home.pillars.n1.text': 'Yazı', 'how.faq.n1.q': 'Soru?', 'how.faq.n1.a': 'Cevap', 'how.faq.9.q': 'Hizmetler?' } }
  const t = dress(tr, 'tr', site({ lists, texts }))
  assert.deepEqual(t.home.pillars.map((p) => [p.title, p.at]), [[tr.home.pillars[2].title, 2], ['Yeni', 6], [tr.home.pillars[0].title, 0]])
  const list = tr.how.faq[9].a as string[]
  assert.deepEqual(t.how.faq.map((f) => [f.q, f.a]), [['Soru?', 'Cevap'], ['Hizmetler?', [list[1], list[0]]]])
  assert.equal(tr.how.faq.length, 10)
})

test('lists: an added item waits for its translation, the others follow at once', () => {
  const lists = { 'how.about': ['n1', '1'] }
  assert.deepEqual(dress(en, 'en', site({ lists, texts: { tr: { 'how.about.n1': 'Yeni' } } })).how.about, [en.how.about[1]])
  assert.deepEqual(dress(en, 'en', site({ lists, texts: { en: { 'how.about.n1': 'New' } } })).how.about, ['New', en.how.about[1]])
  // Nothing left to show would leave a hole.
  assert.deepEqual(dress(en, 'en', site({ lists: { 'how.about': ['n1'] } })).how.about, en.how.about)
})

test('lists: unknown, double, empty and endless ones are refused', () => {
  const bad: unknown[] = [null, [], { x: ['0'] }, { 'how.about': [] }, { 'how.about': ['3'] }, { 'how.about': ['00'] }, { 'how.about': ['0', '0'] }, { 'how.about': ['n0'] },
    { 'how.about': [0] }, { 'how.steps': Array.from({ length: 10 }, (_, i) => `n${i + 1}`) }, { toString: ['0'] }]
  for (const v of bad) assert.equal(parseLists(v), null, JSON.stringify(v))
  assert.deepEqual(parseLists({ 'how.steps': ['5', 'n12'] }), { 'how.steps': ['5', 'n12'] })
})

test('lists: only addresses of real items take a text, a used key is not used again', () => {
  assert.deepEqual(itemOf('how.faq.9.a.n2'), { list: 'how.faq.9.a', key: 'n2', field: '' })
  assert.deepEqual(itemOf('how.faq.n1.q'), { list: 'how.faq', key: 'n1', field: 'q' })
  for (const p of ['how.faq.n1', 'how.faq.n1.x', 'how.faq.n1.q.0', 'how.about.n1.q', 'how.faq.10.q', 'how.title', 'how.faq.__proto__.q']) assert.equal(itemOf(p), null, p)
  assert.equal(freeKey('how.faq', { 'how.faq': ['0', 'n1'] }, ['how.faq.n2.q', 'how.about.n3']), 'n3')
  assert.deepEqual(parseTexts({ tr: { 'how.faq.n1.q': ' Soru?\n', 'how.faq.n1.x': 'x', 'destinations.yer-2': 'Fethiye' } }), { tr: { 'how.faq.n1.q': 'Soru?', 'destinations.yer-2': 'Fethiye' } })
})

test('packages: impossible ones are refused, names are tidied', () => {
  const [silver] = packages
  const bad: unknown[] = [null, {}, [], [null], [{ ...silver, id: 'evil' }], [{ ...silver, name: ' ' }], [{ ...silver, name: 'x'.repeat(25) }], [silver, silver], [{ ...silver, weeksPerYear: 0 }],
    [{ ...silver, weeksPerYear: 1.5 }], [{ ...silver, termYears: 21 }], [{ ...silver, priority: 'evet' }], [...packages, { ...silver, id: 'paket-1' }, { ...silver, id: 'paket-2' }]]
  for (const v of bad) assert.equal(parsePackages(v), null, JSON.stringify(v))
  assert.equal(parsePackages([{ ...silver, id: 'paket-1', name: ' Platin\n Plus ', price: 5 }])?.[0].name, 'Platin Plus')
  assert.ok(!('price' in parsePackages([{ ...silver, price: 5 }])![0]))
})

test('packages: "over five years" goes once one runs for another time, in every language', () => {
  const longer = packages.map((p, i) => (i ? p : { ...p, termYears: 7 }))
  for (const lang of ['tr', 'en', 'de', 'ru'] as const) {
    const t = dress(dicts[lang], lang, site({ packages: longer }))
    assert.notEqual(t.packages.totalLabel, dicts[lang].packages.totalLabel)
    assert.equal(t.packages.rows.total, t.packages.totalLabel)
    assert.equal(standing({ collection: emptyCollection, packages: longer }, lang, 'packages.totalLabel'), t.packages.totalLabel)
  }
  assert.equal(dress(tr, 'tr', site({ packages: longer, texts: { tr: { 'packages.totalLabel': 'Toplam' } } })).packages.totalLabel, 'Toplam')
})

test('packages: the sentences that repeat them are found', () => {
  const found = mentions({})
  for (const p of ['meta.home', 'packages.intro', 'how.rightsText', 'how.rightsTitle']) assert.ok(found.includes(p), p)
  assert.ok(!found.includes('packages.tagline.gold') && found.length < 20)
  assert.ok(found.every((p) => originals.has(p)))
})

test('page photos: only known places and uploads', () => {
  const photo = 'a'.repeat(32)
  assert.deepEqual(parsePictures({ 'home.hero': { photo, video: photo, x: 33.4 }, 'place.yer-1': { photo, x: 0 } }), { 'home.hero': { photo, video: photo, x: 33 }, 'place.yer-1': { photo, x: 0 } })
  for (const v of [null, [], { x: { photo, x: 1 } }, { 'home.view': { photo, x: 101 } }, { 'home.view': { photo: '../x', x: 1 } }, { 'home.view': { photo, video: photo, x: 1 } }, { 'home.view': { photo } }]) assert.equal(parsePictures(v), null, JSON.stringify(v))
})

test('planned places: shown, hidden and added without a villa', () => {
  const ids = (c: Collection) => shownPlaces(c, shownVillas(villaFacts, c)).map((d) => d.id)
  const c = parseCollection({ places: { 'yer-1': 'Fethiye' }, soon: { dubai: false, 'yer-1': true, kalkan: false } })!
  assert.deepEqual(ids(c), ['kalkan', 'greece', 'spain', 'thailand', 'bali', 'zanzibar', 'yer-1'])
  assert.equal(parseCollection({ soon: { 'yer-1': true } }), null)
  assert.equal(parseCollection({ soon: { dubai: 'hayır' } }), null)
})

test('the first villas get a spot of their own on the map', () => {
  const c = parseCollection({ spots: { '101': { lat: 36.2, lng: 29.3 } } })!
  const villas = shownVillas(villaFacts, c)
  assert.deepEqual([villas[0].at, villas[1].at], [{ lat: 36.2, lng: 29.3 }, undefined])
  assert.equal(parseCollection({ spots: { '106': { lat: 1, lng: 1 } } }), null)
})

/* ---------- Other languages ---------- */

test('a changed Turkish text loses its translations, one typed by hand stays', () => {
  const saved = { tr: {}, en: { 'home.heroSub': 'Old', 'how.title': 'Other' }, de: { 'home.heroSub': 'Alt' } }
  const next = rewrite(saved, around, ['home.heroSub'], { tr: { 'home.heroSub': 'Yeni' }, de: { 'home.heroSub': 'Neu' } }, false)
  assert.deepEqual(next, { tr: { 'home.heroSub': 'Yeni' }, en: { 'how.title': 'Other' }, de: { 'home.heroSub': 'Neu' }, ru: {} })
  assert.deepEqual(untranslated({ texts: next, collection: emptyCollection, lists: {} }), { 'home.heroSub': 'Yeni' })
})

test('kept translations are not made again; the first text back needs none', () => {
  const next = rewrite({}, around, ['home.heroSub'], { tr: { 'home.heroSub': 'Yeni' } }, true)
  assert.equal(next.en?.['home.heroSub'], en.home.heroSub)
  assert.deepEqual(untranslated({ texts: next, collection: emptyCollection, lists: {} }), {})
  const back = rewrite(next, around, ['home.heroSub'], { tr: { 'home.heroSub': tr.home.heroSub } }, false)
  assert.deepEqual(back, { tr: {}, en: {}, de: {}, ru: {} })
})

test('what still needs a translation: added villas and places too, nothing taken off', () => {
  const collection = parseCollection({
    places: { 'yer-1': 'Bodrum' },
    villas: { '106': { place: 'yer-1', facts: villaFacts['101'], about: 'Güzel.', at: null } },
    photos: { '106': ['a', 'b', 'c'].map((c) => c.repeat(32)) },
  })!
  const texts = { tr: { 'how.faq.n1.q': 'Soru', 'how.faq.n1.a': 'Cevap', 'destinations.yer-1': 'Bodrum, Muğla' }, en: {} }
  assert.deepEqual(untranslated({ texts, collection, lists: {} }), { 'destinations.yer-1': 'Bodrum, Muğla', 'villas.about.106': 'Güzel.' })
  assert.equal(Object.keys(untranslated({ texts, collection, lists: { 'how.faq': ['n1'] } })).length, 4)
  const t = (lang: 'tr' | 'en', dict: Dict) => dress(dict, lang, site({ collection, texts: { ...texts, en: { 'villas.about.106': 'Lovely.' } } }))
  assert.deepEqual([t('en', en).villas.about['106'], t('tr', tr).villas.about['106']], ['Lovely.', 'Güzel.'])
})

test('translations that arrive late never touch what changed meanwhile', () => {
  const from = { a: 'Eski', b: 'Aynı', c: 'Aynı' }
  const now = { tr: { a: 'Yeni', b: 'Aynı', c: 'Aynı' }, en: { c: 'By hand' } }
  const next = withTranslations(now, from, now.tr, { en: { a: 'Old', b: 'Same', c: 'Machine' } })
  assert.deepEqual(next.en, { b: 'Same', c: 'By hand' })
})

test('long work is sent in parts the server takes', () => {
  const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`k${i}`, 'x'.repeat(i === 5 ? 3000 : 900)]))
  const list = parts(many)
  assert.deepEqual(Object.assign({}, ...list), many)
  assert.ok(list.every((p) => Object.keys(p).length <= 20 && Object.values(p).join('').length <= 6000))
})

const model = (say: (keys: Record<string, string>, system: string) => unknown) => ({
  run: async (_: string, input: Record<string, unknown>) => {
    const [system, user] = input.messages as { content: string }[]
    return { choices: [{ message: { content: say(JSON.parse(user.content), system.content) } }] }
  },
})

test('translating: each language gets its own, wrapped answers are understood', async () => {
  const AI = model((texts, system) => `İşte:\n\`\`\`json\n${JSON.stringify(Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, `${/into (\w+)/.exec(system)![1]} ${v}`])))}\n\`\`\``)
  assert.deepEqual(await translate({ 'home.heroSub': 'Merhaba' }, { AI }), {
    texts: { en: { 'home.heroSub': 'English Merhaba' }, de: { 'home.heroSub': 'German Merhaba' }, ru: { 'home.heroSub': 'Russian Merhaba' } },
  })
})

test('translating: chatter, missing keys and failures are left out, never put on the site', async () => {
  let n = 0
  const AI = model(() => ['{"t1": "Hello", "t9": "x"}', 'Sorry, I cannot do that.', JSON.stringify({ t1: 'x'.repeat(500), t2: 5 })][n++])
  const done = await translate({ 'home.heroSub': 'Merhaba', 'how.title': 'Nasıl?' }, { AI })
  assert.deepEqual(done, { texts: { en: { 'home.heroSub': 'Hello' }, de: {}, ru: {} } })
  const broken = { run: async () => { throw new Error('3036') } }
  assert.deepEqual(await translate({ 'home.heroSub': 'Merhaba' }, { AI: broken }), { status: 503, error: 'unavailable' })
  assert.deepEqual(await translate({ 'home.heroSub': 'Merhaba' }, {}), { status: 503, error: 'unavailable' })
})

test('translating: only texts of the site, not too many at once', async () => {
  const AI = model(() => assert.fail('must not be asked'))
  for (const v of [null, [], {}, { x: 'y' }, { 'home.heroSub': '' }, { 'home.heroSub': 5 }]) assert.deepEqual(await translate(v, { AI }), { status: 400, error: 'value' })
  assert.deepEqual(await translate({ 'home.heroSub': 'x'.repeat(6001) }, { AI }), { status: 413, error: 'size' })
})

/* ---------- Videos ---------- */

function store() {
  const files = new Map<string, Uint8Array>()
  const PHOTOS: PhotoStore = {
    put: async (key, value) => files.set(key, new Uint8Array(await new Response(value).arrayBuffer())),
    get: async (key, o) => {
      const all = files.get(key)
      if (!all) return null
      const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(o?.range?.get('Range') ?? '') ?? []
      if (from === undefined) return { body: new Blob([all as BlobPart]).stream(), size: all.length }
      const offset = Number(from)
      if (offset >= all.length) throw new Error('get: The requested range is not satisfiable (10039)')
      const length = Math.min(to ? Number(to) + 1 : all.length, all.length) - offset
      return { body: new Blob([all.slice(offset, offset + length)]).stream(), size: all.length, range: { offset, length } }
    },
  }
  return { files, PHOTOS }
}
const send = (size: number, o: Record<string, string> = {}) =>
  new Request(`${SITE}/admin/api/videos`, { method: 'POST', body: new Uint8Array(Math.min(size, 5000)).fill(7), headers: { Origin: SITE, 'Content-Type': 'video/mp4', 'Content-Length': String(size), ...o } })

test('a video is kept and answered piece by piece, as iPhones ask for it', async () => {
  const { PHOTOS } = store()
  const kept = await keepVideo(send(5000), { PHOTOS })
  assert.ok('id' in kept)
  const get = (range?: string) => video(new Request(`${SITE}/api/video/${kept.id}.mp4`, { headers: range ? { Range: range } : {} }), { PHOTOS })
  const whole = await get()
  assert.deepEqual([whole.status, whole.headers.get('Content-Type'), whole.headers.get('Accept-Ranges'), (await whole.arrayBuffer()).byteLength], [200, 'video/mp4', 'bytes', 5000])
  const first = await get('bytes=0-1')
  assert.deepEqual([first.status, first.headers.get('Content-Range'), first.headers.get('Content-Length'), (await first.arrayBuffer()).byteLength], [206, 'bytes 0-1/5000', '2', 2])
  assert.equal((await get('bytes=4000-')).headers.get('Content-Range'), 'bytes 4000-4999/5000')
  assert.equal((await get('bytes=9000-')).status, 416)
})

test('no other files, senders or sizes; a missing video is not found', async () => {
  const { files, PHOTOS } = store()
  assert.deepEqual(await keepVideo(send(5000, { 'Content-Type': 'text/html' }), { PHOTOS }), { status: 415, error: 'type' })
  assert.deepEqual(await keepVideo(send(5000, { Origin: 'https://baska.test' }), { PHOTOS }), { status: 403, error: 'origin' })
  assert.deepEqual(await keepVideo(send(60_000_001), { PHOTOS }), { status: 413, error: 'size' })
  assert.deepEqual(await keepVideo(send(5000), {}), { status: 503, error: 'unavailable' })
  assert.equal(files.size, 0)
  for (const name of [`${'0'.repeat(32)}.mp4`, 'x.mp4', `${'0'.repeat(32)}.jpg`]) assert.equal((await video(new Request(`${SITE}/api/video/${name}`), { PHOTOS })).status, 404)
})

test('history says what happened to lists, packages, photos, places and languages', () => {
  const [silver, gold, premium] = packages
  assert.deepEqual(describe('lists', {}, { 'how.faq': ['1', '0', 'n1'] }), ['Sık sorulan sorular: 1 soru eklendi', 'Sık sorulan sorular: 8 soru kaldırıldı', 'Sık sorulan sorular: sıra değişti'])
  assert.deepEqual(describe('packages', packages, [premium, { ...silver, weeksPerYear: 2 }]), ['Gold paketi kaldırıldı', 'Silver: her yıl 1 yerine 2 hafta', 'Paketlerin sırası değişti'])
  assert.deepEqual(describe('packages', [gold], [gold]), [])
  const photo = 'a'.repeat(32)
  assert.deepEqual(describe('pictures', { 'home.view': { photo, x: 5 } }, { 'home.hero': { photo, video: photo, x: 5 } }), ['Ana sayfa, “Kalkan’dan başlayan bir kulüp”: ilk haline döndü', 'Ana sayfa açılışı: yeni video'])
  assert.deepEqual(describe('collection', emptyCollection, { ...emptyCollection, soon: { dubai: false } }), ['Dubai: planlanan bölgelerde görünmüyor'])
  assert.deepEqual(describe('texts', { tr: {} }, { tr: { 'how.faq.n1.q': 'Soru' }, en: { 'how.title': 'x' }, ru: { 'how.title': 'x' } }), ['Yeni yazı: “Soru”', 'Çevirisi güncellendi: İngilizce, Rusça'])
})
