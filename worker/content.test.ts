import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkContact, contactDefaults, parseContact, phoneDisplay } from '../src/data/contact.ts'
import { mapTexts, originals, parseTexts, tidy } from '../src/i18n/texts.ts'
import { addStay, aroundDay, bookedNights, clearRange, movements, pickWeek, weekOf } from '../src/data/stays.ts'
import { parseVillaFacts, toVillas, villaFacts } from '../src/data/villas.ts'
import { defaults, describe, stayLabel } from '../src/panel/describe.ts'
import { merge } from '../src/panel/merge.ts'

const s = (a: number, b: number) => ({ start: `2027-06-${String(a).padStart(2, '0')}`, end: `2027-06-${String(b).padStart(2, '0')}` })

test('booking a range joins what it overlaps and leaves neighbours alone', () => {
  assert.deepEqual(addStay([], s(5, 12)), [s(5, 12)])
  assert.deepEqual(addStay([s(12, 19)], s(5, 12)), [s(5, 12), s(12, 19)])
  assert.deepEqual(addStay([s(5, 12), s(19, 26)], s(10, 20)), [s(5, 26)])
  assert.deepEqual(addStay([s(5, 12)], s(6, 8)), [s(5, 12)])
})

test('freeing a range keeps the rest of the stay', () => {
  assert.deepEqual(clearRange([s(5, 19)], s(8, 10)), [s(5, 8), s(10, 19)])
  assert.deepEqual(clearRange([s(5, 12), s(12, 19)], s(5, 12)), [s(12, 19)])
  assert.deepEqual(clearRange([s(5, 12)], s(12, 19)), [s(5, 12)])
  assert.deepEqual(clearRange([s(5, 12)], s(1, 30)), [])
})

test('booked nights are counted inside the range only', () => {
  assert.equal(bookedNights([s(5, 12), s(19, 26)], s(10, 20)), 3)
  assert.equal(bookedNights([{ start: '2027-03-27', end: '2027-04-03' }], { start: '2027-03-01', end: '2027-04-01' }), 5)
})

test('villa details: the pages show the same as before the panel', () => {
  assert.deepEqual(parseVillaFacts({}), villaFacts)
  assert.deepEqual(toVillas(villaFacts).map((v) => [v.id, v.layout, v.bathrooms, v.capacity]), [
    ['101', '1+1', 1, '2–4'], ['102', '3+1', 3, '6–8'], ['103', '2+1', 3, '4–6'], ['104', '3+1', 3, '8–10'], ['105', '3+1', 3, '6–8'],
  ])
})

test('villa details: impossible values are refused', () => {
  const v = villaFacts['101']
  for (const bad of [{ bedrooms: 0 }, { bedrooms: 1.5 }, { bathrooms: '2' }, { guestsMin: 6 }, { guestsMax: 99 }, { jacuzzi: 1 }, { extra: 1 }]) {
    assert.equal(parseVillaFacts({ '101': { ...v, ...bad } }), null, JSON.stringify(bad))
  }
  assert.equal(parseVillaFacts({ '999': v }), null)
  assert.equal(parseVillaFacts({ '101': null }), null)
})

test('contact: numbers are understood however they are typed', () => {
  for (const typed of ['0850 510 21 85', '850 510 21 85', '+90 (850) 510-21-85', '00908505102185', '908505102185']) {
    assert.equal(checkContact({ ...contactDefaults, phone: typed }).value.phone, '908505102185', typed)
  }
  assert.equal(checkContact({ ...contactDefaults, phone: '+49 30 1234567' }).value.phone, '49301234567')
  assert.equal(phoneDisplay('908505102185'), '+90 850 510 21 85')
  for (const typed of ['', '0850', '0850 510 21 8', '0850 510 21 855', '0850 abc 21 85']) {
    assert.deepEqual(checkContact({ ...contactDefaults, phone: typed }).wrong, ['phone'], typed)
  }
})

test('contact: the site keeps showing today’s details, wrong ones are named', () => {
  assert.deepEqual(parseContact(contactDefaults), contactDefaults)
  const link = checkContact({ ...contactDefaults, instagram: 'https://www.instagram.com/BdPrivateVillaClub/?hl=tr' })
  assert.equal(link.value.instagram, 'bdprivatevillaclub')
  assert.equal(parseContact({ ...contactDefaults, whatsapp: '', instagram: '' })?.whatsapp, '')
  const bad = checkContact({ phone: '1', whatsapp: '1', email: 'a@b', instagram: 'iki kelime', address: ['  '] })
  assert.deepEqual([...bad.wrong].sort(), ['address', 'email', 'instagram', 'phone', 'whatsapp'])
  assert.equal(parseContact(null), null)
})

test('history says what changed', () => {
  assert.equal(stayLabel({ start: '2027-05-29', end: '2027-06-05' }), '29 Mayıs – 5 Haziran 2027')
  assert.equal(stayLabel({ start: '2026-12-26', end: '2027-01-02' }), '26 Aralık 2026 – 2 Ocak 2027')
  const after = { ...defaults.occupancy, '101': [s(5, 12)] }
  assert.deepEqual(describe('occupancy', defaults.occupancy, after), ['Villa 101: 5–12 Haziran 2027 dolu yapıldı'])
  assert.deepEqual(describe('occupancy', after, defaults.occupancy), ['Villa 101: 5–12 Haziran 2027 boş yapıldı'])
  assert.deepEqual(
    describe('villas', villaFacts, { ...villaFacts, '102': { ...villaFacts['102'], bathrooms: 4, jacuzzi: false } }),
    ['Villa 102: Banyo 3 yerine 4', 'Villa 102: Jakuzi var yerine yok'],
  )
  assert.deepEqual(describe('contact', contactDefaults, { ...contactDefaults, phone: '905321234567' }), ['Telefon: +90 532 123 45 67'])
})

test('a booking week runs from Saturday to Saturday', () => {
  assert.deepEqual(weekOf('2027-01-09'), { start: '2027-01-09', end: '2027-01-16' })
  assert.deepEqual(weekOf('2027-01-15'), { start: '2027-01-09', end: '2027-01-16' })
  assert.deepEqual(weekOf('2026-12-29'), { start: '2026-12-26', end: '2027-01-02' })
})

test('tapping weeks: neighbours join, a far one starts over, the same one clears', () => {
  assert.deepEqual(pickWeek(null, s(5, 12)), s(5, 12))
  assert.deepEqual(pickWeek(s(5, 12), s(12, 19)), s(5, 19))
  assert.deepEqual(pickWeek(s(12, 19), s(5, 12)), s(5, 19))
  assert.deepEqual(pickWeek(s(5, 12), s(19, 26)), s(19, 26))
  assert.deepEqual(pickWeek(s(5, 19), s(5, 12)), s(5, 12))
  assert.equal(pickWeek(s(5, 12), s(5, 12)), null)
})

test('two people editing: both changes stay unless they are the same field', () => {
  const mine = { ...villaFacts, '101': { ...villaFacts['101'], bathrooms: 2 } }
  const theirs = { ...villaFacts, '101': { ...villaFacts['101'], jacuzzi: false }, '104': { ...villaFacts['104'], bedrooms: 4 } }
  const both = merge(villaFacts, mine, theirs)
  assert.deepEqual([both['101'].bathrooms, both['101'].jacuzzi, both['104'].bedrooms], [2, false, 4])
  assert.deepEqual(merge(['a'], ['a'], ['b']), ['b'])
  assert.deepEqual(merge(['a'], ['c'], ['b']), ['c'])
})

test('the villa today: the stay it is in and the next one', () => {
  const stays = [s(12, 19), s(1, 5), s(5, 8)]
  assert.deepEqual(aroundDay(stays, '2027-06-04'), { now: s(1, 5), next: s(5, 8) })
  // On the day guests change, the villa belongs to those arriving.
  assert.deepEqual(aroundDay(stays, '2027-06-05'), { now: s(5, 8), next: s(12, 19) })
  assert.deepEqual(aroundDay(stays, '2027-06-08'), { now: null, next: s(12, 19) })
  assert.deepEqual(aroundDay([], '2027-06-08'), { now: null, next: null })
})

test('arrivals and departures come in order, guests leave before others arrive', () => {
  const all = { '101': [s(5, 12)], '102': [s(12, 19)] }
  const said = movements(all, '2027-06-06').map((m) => `${m.date.slice(8)} ${m.villaId} ${m.kind}`)
  assert.deepEqual(said, ['12 101 departure', '12 102 arrival', '19 102 departure'])
})

test('two people changing different texts: both stay, one put back stays back', () => {
  const base = { tr: { a: 'eski', b: 'eski' } } as Record<string, Record<string, string>>
  assert.deepEqual(merge(base, { tr: { a: 'eski', b: 'eski', c: 'yeni' } }, { tr: { a: 'başka', b: 'eski' } }), { tr: { a: 'başka', b: 'eski', c: 'yeni' } })
  assert.deepEqual(merge(base, { tr: { b: 'eski' } }, { tr: { a: 'eski', b: 'başka' } }), { tr: { b: 'başka' } })
  assert.deepEqual(merge({}, { tr: { a: 'yeni' } }, {}), { tr: { a: 'yeni' } })
})

test('texts: every plain text has an address, functions stay as they are', () => {
  assert.equal(originals.get('home.heroSub'), 'Tatilinizi düşünmeyin. Sadece nereye gideceğinize karar verin.')
  assert.equal(originals.get('how.faq.0.q'), 'Günlük villa kiralaması yapıyor musunuz?')
  assert.equal(originals.has('common.weeks'), false)
  assert.equal(originals.has('meta.locale'), false)
  const fn = (n: number) => `${n}`
  assert.deepEqual(mapTexts({ a: 'x', b: ['y', { c: 'z' }], fn }, (path) => path), { a: 'a', b: ['b.0', { c: 'b.1.c' }], fn })
})

test('texts: typed text is one tidy line and keeps the spaces between the parts of a title', () => {
  assert.equal(tidy('home.heroLead.before', '  Eviniz.\n\nTatiliniz. '), 'Eviniz. Tatiliniz. ')
  assert.equal(tidy('home.storyTitle.after', 'bir deneyim.'), ' bir deneyim.')
  assert.equal(tidy('home.heroSub', ' \n\u200b '), '')
})

test('texts: damaged ones refuse everything, ones the site no longer has are dropped', () => {
  assert.deepEqual(parseTexts({}), {})
  assert.deepEqual(parseTexts({ tr: { 'home.heroSub': ' Yeni ', 'yok.boyle': 'x', constructor: 'x' } }), { tr: { 'home.heroSub': 'Yeni' } })
  for (const bad of [null, [], 'x', { fr: {} }, { tr: null }, { tr: ['x'] }, { tr: { 'home.heroSub': '' } }, { tr: { 'home.heroSub': 5 } }, { tr: { 'home.heroSub': 'x'.repeat(3001) } }]) {
    assert.equal(parseTexts(bad), null, JSON.stringify(bad)?.slice(0, 60))
  }
})

test('history shows the old and the new text, also when it is put back', () => {
  const changed = { tr: { 'common.back': 'Dön' } }
  assert.deepEqual(describe('texts', {}, changed), ['“Geri” yerine “Dön”'])
  assert.deepEqual(describe('texts', changed, {}), ['“Dön” yerine “Geri”'])
})
