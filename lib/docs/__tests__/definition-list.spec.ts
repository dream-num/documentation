import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readDefinitionList } from '../definition-list'

test('glossary entries retain inline formatting and footnotes when projected into Markdown', () => {
  assert.deepEqual(readDefinitionList('P95\n: Latency of `importBuffer`[^time]\nRSS\n: Memory usage'), [
    'P95 — Latency of `importBuffer`[^time]',
    'RSS — Memory usage',
  ])
})

test('API parameter types stay paired with the right description', () => {
  assert.deepEqual(readDefinitionList('`id` `string`\n: Unit ID\n`rev` `number`\n: Version'), [
    '`id` `string` — Unit ID',
    '`rev` `number` — Version',
  ])
  assert.equal(readDefinitionList('Term\n: Description\nUnrelated prose'), undefined)
})
