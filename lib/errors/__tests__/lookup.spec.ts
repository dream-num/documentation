import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guides } from '../guides'
import { extractCodes, filterCodes, findCodes, knownCode } from '../lookup'

test('a pasted log yields only unique standalone IDs, in order, even across lines', () => {
  const log = '[Univer u11001] private-cell-value\nhttps://docs.univer.ai/errors/U11001\nU10036\nU99999'
  assert.deepEqual(extractCodes(log), ['U11001', 'U10036', 'U99999'])
  assert.deepEqual(extractCodes('xU11001 U110010 _U11001 U11001_id'), [])
  assert.equal(knownCode('U99999'), false)
  assert.equal(knownCode('constructor'), false)
})

test('a code, qualified member or translated title identifies the same guide', () => {
  for (const language of ['zh', 'en'] as const) {
    const title = guides.U51304[language].title
    for (const query of ['u51304', 'UniverError.Fail.EditHistory.ComparisonAdapterMissing', title]) {
      assert.deepEqual(
        findCodes(query, (id) => guides[id][language].title),
        ['U51304'],
      )
    }
  }
})

test('a pasted diagnostic does not turn the surrounding text into a search term', () => {
  const log = 'private data U51304\nhttps://docs.univer.ai/errors/U51304\nAnother error U10036'
  assert.deepEqual(
    findCodes(log, (id) => guides[id].en.title),
    ['U51304', 'U10036'],
  )
})

test('package and behavior narrow the same search and count the other available choices', () => {
  const matches = findCodes('U10001 U11102 U10036 U51304', (id) => guides[id].zh.title)
  const { results, counts, packages } = filterCodes(matches, '@univerjs/core', 'report')
  assert.deepEqual(results, ['U10036'])
  assert.deepEqual(counts, { fail: 1, report: 1 })
  assert.deepEqual(
    packages,
    new Map([
      ['@univerjs/core', 1],
      ['@univerjs/sheets-ui', 1],
    ]),
  )
  assert.deepEqual(filterCodes(matches, '', 'report').results, ['U11102', 'U10036'])
  assert.deepEqual(filterCodes(matches, '@univerjs/core', 'all').results, ['U10001', 'U10036'])
})

test('clearing filters restores pasted codes in order, including unrecognized codes', () => {
  const matches = extractCodes('U99999 U51304 U10036 U51304')
  assert.deepEqual(filterCodes(matches, '@univerjs-pro/edit-history', 'report').results, [])
  assert.deepEqual(filterCodes(matches, '', 'fail').results, ['U51304'])
  assert.deepEqual(filterCodes(matches, '', 'all').results, ['U99999', 'U51304', 'U10036'])
})
