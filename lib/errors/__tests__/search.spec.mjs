import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filterErrorPages, getErrorCode } from '../search.ts'

test('recognizes SDK links and pasted errors without forwarding runtime values', () => {
  for (const value of ['1001', 'u1001', 'https://docs.univer.ai/errors/1001', 'UniverError: [U1001] Example']) {
    assert.equal(getErrorCode(value), 1001)
  }
  assert.equal(getErrorCode('Plugin SHEET_PLUGIN already registered by presets or other ways!'), 1001)
  assert.equal(getErrorCode('[PluginService]: duplicated plugin name for "my.plugin".'), 1001)
  assert.equal(getErrorCode('[UniverInstanceService]: cannot create a unit with the same unit id: example.'), 1006)
  assert.equal(getErrorCode('[CommandService]: command "my-id" is not registered.'), 2001)
  assert.equal(getErrorCode('[UniverInstanceService]: no document with unitId sample!'), 1008)
  assert.equal(getErrorCode('[CommandService]: could not add a listener twice.'), 2003)
  assert.equal(getErrorCode('[CommandService]: could not add a collab mutation listener twice.'), 2003)
  assert.equal(getErrorCode('TypeError: Command has registered as a single command.'), 2004)
  assert.equal(getErrorCode('[CommandService]: Command handler should not return a promise.'), 2005)
  assert.equal(getErrorCode('command "sample" skipped because CommandService is disposed.'), 2006)
  assert.equal(getErrorCode('2026'), undefined)
  assert.equal(getErrorCode('U10010'), undefined)
})

test('filters localized pages by title and SDK terminology', () => {
  const pages = [
    { code: 1004, title: '插件缺少名称', description: '检查插件名称' },
    { code: 2001, title: '命令未注册', description: '检查命令 ID' },
  ]
  assert.deepEqual(filterErrorPages(pages, '  插件  '), [pages[0]])
  assert.deepEqual(filterErrorPages(pages, 'CommandService'), [pages[1]])
  assert.deepEqual(filterErrorPages(pages, 'UNKNOWN_CODE'), [])
})
