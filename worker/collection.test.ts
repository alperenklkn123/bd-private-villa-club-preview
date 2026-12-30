import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  allVillas, emptyCollection, isAltered, isTaken, newDraft, parseCollection, parseDraft, placeNamed, shownPlaces, shownVillas, withDraft, type Collection, type Draft,
} from '../src/data/collection.ts'
import { packages } from '../src/data/packages.ts'
import { villaFacts } from '../src/data/villas.ts'
import { aboutFromFacts, anyNumber } from '../src/i18n/collectionTexts.ts'
import { LANGS } from '../src/i18n/lang.ts'
import { dress, originals } from '../src/i18n/texts.ts'
import { tr } from '../src/i18n/tr.ts'
import { describe, placeNames } from '../src/panel/describe.ts'

const photo = (n: number) => String(n).padStart(32, '0')
const photos = [photo(1), photo(2), photo(3)]
const facts = { ...villaFacts['102'], heatedPool: false, seaView: false }
const draft: Draft = { ...newDraft(emptyCollection), place: 'greece', photos, facts, about: 'Yeni  villa.\n', at: { lat: 38.12345678, lng: 24 } }
const one = parseCollection(withDraft(emptyCollection, draft))!

test('a new villa gets the next free number', () => {
  assert.equal(newDraft(emptyCollection).id, '106')
  assert.equal(newDraft(one).id, '107')
  assert.equal(newDraft({ ...emptyCollection, villas: { '9999': one.villas['106'] } }).id, '100')
  assert.equal(isTaken('103', emptyCollection), true)
  assert.equal(isTaken('106', one), true)
  assert.equal(isTaken('constructor', one), false)
})

test('a finished villa is on the site with its place, facts and photos', () => {
  assert.deepEqual(one.villas['106'], { place: 'greece', facts, about: 'Yeni villa.', at: { lat: 38.123457, lng: 24 } })
  const v = shownVillas(villaFacts, one).find((x) => x.id === '106')!
  assert.deepEqual([v.destinationId, v.layout, v.capacity, v.photos], ['greece', '3+1', '6–8', photos])
  assert.deepEqual(shownPlaces(one, shownVillas(villaFacts, one)).filter((d) => d.active).map((d) => d.id), ['kalkan', 'greece'])
})

test('a place the club types itself gets its own tab, and only while it has a villa', () => {
  const c = parseCollection(withDraft(emptyCollection, { ...draft, place: '', newPlace: ' Bodrum,  Türkiye ' }))!
  assert.deepEqual(c.places, { 'yer-1': 'Bodrum, Türkiye' })
  assert.equal(c.villas['106'].place, 'yer-1')
  assert.equal(shownPlaces(c, shownVillas(villaFacts, c)).some((d) => d.id === 'yer-1'), true)
  const hidden = { ...c, hidden: ['106'] }
  assert.equal(shownPlaces(hidden, shownVillas(villaFacts, hidden)).some((d) => d.id === 'yer-1'), false)
  assert.equal(placeNamed('BODRUM', placeNames(c)), 'yer-1')
  assert.equal(placeNamed('kalkan', placeNames(c)), 'kalkan')
  assert.equal(placeNamed('Fethiye', placeNames(c)), undefined)
  // A second place doesn't overwrite the first.
  assert.deepEqual(Object.keys(withDraft(c, { ...draft, id: '107', place: '', newPlace: 'Fethiye' }).places), ['yer-1', 'yer-2'])
})

test('nothing half-finished or impossible is accepted', () => {
  const villa = one.villas['106']
  const wrong = (c: Partial<Record<keyof Collection, unknown>>) => parseCollection({ ...one, ...c })
  for (const bad of [
    { villas: { '106': { ...villa, place: 'ay' } } },
    { villas: { '106': { ...villa, place: 'constructor' } } },
    { villas: { '106': { ...villa, about: '  ' } } },
    { villas: { '106': { ...villa, at: { lat: 99, lng: 1 } } } },
    { villas: { '106': { ...villa, facts: { ...facts, bedrooms: 0 } } } },
    { villas: { '106': villa, '103': villa }, photos: { '106': photos, '103': photos } },
    { villas: { '1x': villa } },
    { photos: {} },
    { photos: { '106': photos.slice(1) } },
    { photos: { '106': [photos[0], photos[0], photos[0]] } },
    { photos: { '106': ['01', '02', '03'] } },
    { photos: { '106': ['../../x', ...photos] } },
    { photos: { '106': photos, '107': photos } },
    { places: { 'yer-1': '' } },
    { places: { kalkan: 'Başka' } },
    { hidden: ['999'] },
    { hidden: 'x' },
  ]) assert.equal(wrong(bad), null, JSON.stringify(bad).slice(0, 90))
  assert.equal(parseCollection(null), null)
  assert.deepEqual(parseCollection({}), emptyCollection)
})

test('a hidden villa leaves the site but keeps everything it has', () => {
  const c = parseCollection({ ...one, hidden: ['106', '102', '102'] })!
  assert.deepEqual(shownVillas(villaFacts, c).map((v) => v.id), ['101', '103', '104', '105'])
  assert.equal(allVillas(villaFacts, c).length, 6)
  assert.deepEqual(c.photos['106'], photos)
})

test('texts that count the five villas change by themselves, in every language', () => {
  for (const { lang } of LANGS) {
    assert.deepEqual(Object.keys(anyNumber[lang]), Object.keys(anyNumber.tr))
    for (const path of Object.keys(anyNumber[lang])) assert.equal(originals.has(path), true, path)
  }
  const look = (collection: Collection, texts = {}) => dress(tr, 'tr', { collection, altered: isAltered(collection), villas: shownVillas(villaFacts, collection), texts, lists: {}, packages })
  assert.equal(look(emptyCollection), tr)
  assert.equal(look(one).home.villasTitle, 'Kulübün özel villaları')
  assert.equal(look(one, { tr: { 'home.villasTitle': 'Altı villa' } }).home.villasTitle, 'Altı villa')
  assert.equal(look(one).villas.about['106'], 'Yeni villa.')
  assert.equal(look({ ...one, hidden: ['106'] }).home.villasTitle, tr.home.villasTitle)
  assert.equal(look({ ...emptyCollection, hidden: ['101'] }).home.villasTitle, 'Kulübün özel villaları')
})

test('the ready-made sentence only says what is true', () => {
  const v = allVillas(villaFacts, one).find((x) => x.id === '106')!
  assert.equal(aboutFromFacts(v, 'tr'), 'Villa 106, 3+1 planı, 3 banyosu ve 6–8 kişilik kapasitesiyle kulüp üyelerini ağırlıyor. Villada özel havuz, jakuzi ve barbekü alanı var.')
  assert.match(aboutFromFacts({ ...v, heatedPool: true }, 'tr'), /Villada ısıtmalı özel havuz, jakuzi ve barbekü alanı var\.$/)
  assert.match(aboutFromFacts({ ...v, privatePool: false, jacuzzi: false, bbq: false }, 'tr'), /ağırlıyor\.$/)
  assert.equal(aboutFromFacts({ ...v, bathrooms: 1 }, 'en'), 'Villa 106 has a 3+1 layout with 1 bathroom and room for 6–8 guests.')
})

test('an unfinished villa can be kept at any point, damaged answers can not', () => {
  assert.deepEqual(parseDraft({ villa: null }), { villa: null })
  assert.deepEqual(parseDraft({ villa: newDraft(emptyCollection) }), { villa: newDraft(emptyCollection) })
  for (const bad of [{ id: 5 }, { photos: ['x'] }, { facts: {} }, { stays: [{ start: 'x', end: 'y' }] }, { done: [1] }, { noMap: 'x' }, { about: 'x'.repeat(1501) }]) {
    assert.equal(parseDraft({ villa: { ...draft, ...bad } }), null, JSON.stringify(bad).slice(0, 60))
  }
})

test('history says what happened to the villas', () => {
  assert.deepEqual(describe('collection', emptyCollection, one), ['Villa 106 eklendi (Yunanistan)'])
  assert.deepEqual(describe('collection', one, emptyCollection), ['Villa 106 siteden kalktı'])
  const later = { ...one, hidden: ['103'], photos: { '106': [...photos].reverse(), '101': ['01', '02', '03'] }, villas: { '106': { ...one.villas['106'], about: 'Başka', facts: { ...facts, bedrooms: 4 } } } }
  assert.deepEqual(describe('collection', one, later), [
    'Villa 106: Yatak odası 3 yerine 4', 'Villa 106: tanıtım yazısı değişti', 'Villa 101: fotoğraflar değişti', 'Villa 106: fotoğraflar değişti', 'Villa 103 gizlendi',
  ])
  assert.deepEqual(describe('collection', later, one).at(-1), 'Villa 103 yeniden gösterildi')
})
