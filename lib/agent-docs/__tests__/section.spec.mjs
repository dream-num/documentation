import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readMarkdownSection } from '../section.ts'

test('read an API member with its registering package and stop before the next member', () => {
  const page = [
    '## Setup [#setup]',
    'Register the feature before opening a document.',
    '## `@univerjs/sheets-sort` [#sort-members]',
    '### Sort [#sort]',
    '```ts',
    '### An example containing a heading [#example]',
    '```',
    '#### Parameters [#parameters]',
    'A column index.',
    '### Another method [#other]',
  ].join('\n')
  const section = readMarkdownSection(page, 'sort')
  assert.equal(section.facadeImport, '@univerjs/sheets-sort/facade')
  assert.match(section.setup, /before opening/)
  assert.match(section.lines.join('\n'), /Parameters/)
  assert.doesNotMatch(section.lines.join('\n'), /Another method/)
  assert.equal(readMarkdownSection(page, 'example'), undefined)
})

test('read a localized heading from a browser URL', () => {
  const page = '## 文档 [#文档]\n正文\n## 更多 [#更多]'
  assert.deepEqual(readMarkdownSection(page, encodeURIComponent('文档')).lines, ['## 文档 [#文档]', '正文'])
})
