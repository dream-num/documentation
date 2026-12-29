import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { cleanCodeAnnotations, readCodeExample } from '../code-example'

test('copying a migration applies deletions without collapsing the visible diff', () => {
  const lines = [
    createElement('span', { className: 'line line-diff-remove' }, '  register(old)'),
    createElement(
      'span',
      { className: 'line line-diff-add' },
      '  register(',
      createElement('span', {}, 'current'),
      ')',
    ),
    createElement('span', { className: 'line' }),
    createElement('span', { className: 'line line-highlighted' }, '  start()'),
  ]
  assert.deepEqual(readCodeExample(createElement('code', {}, lines)), {
    code: '  register(current)\n\n  start()',
    lineCount: 4,
    defaultExpanded: false,
  })
})

test('long examples reveal focused lines and diagnostics on first read', () => {
  const context = Array.from({ length: 21 }, () => createElement('span', { className: 'line' }, 'setup()'))
  for (const marker of ['line-focused', 'line-warning', 'line-error']) {
    const target = createElement('span', { className: `line ${marker}` }, 'check()')
    assert.equal(readCodeExample([...context, target]).defaultExpanded, true)
  }
  assert.equal(readCodeExample(context).defaultExpanded, false)
})

test('Markdown keeps executable lines and literal text while dropping Shiki directives', () => {
  const source = [
    '  // [!code word:current]',
    '  register(old) // [!code --]',
    '  register(current) // [!code ++]',
    '',
    '  start() // [!code focus]',
    '  console.log("// [!code --]") // [!code warning]',
    '  throw new Error("stop") // [!code error]',
  ].join('\n')
  assert.equal(
    cleanCodeAnnotations(source),
    '  register(current)\n\n  start()\n  console.log("// [!code --]")\n  throw new Error("stop")',
  )
})
