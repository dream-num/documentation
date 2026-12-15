import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { format } from 'oxfmt'
import { errorLocales } from '../i18n/error-locales.ts'

// Pass the matching Univer checkout to sync. A standalone --check validates the committed catalog and translations.
const root = resolve(import.meta.dirname, '..')
const target = resolve(root, 'lib/errors/catalog.json')
const check = process.argv.includes('--check')
const checkout = process.argv.slice(2).find((arg) => arg !== '--check')
const committed = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : []
let catalog = committed
if (checkout) {
  const source = resolve(checkout, 'packages/core/src/common/univer-error.ts')
  const { UniverErrorCode, univerErrorMessages } = await import(pathToFileURL(source).href)
  catalog = Object.entries(UniverErrorCode).map(([name, code]) => ({ code, name, message: univerErrorMessages[code] }))
  catalog.sort((a, b) => a.code - b.code)
  if (check) assert.deepEqual(catalog, committed, 'Sync the error catalog with the selected SDK checkout')
} else {
  assert(check, 'Usage: node scripts/sync-error-codes.mjs [--check] <univer-checkout>')
}

// On pull requests HEAD is GitHub's merge commit. Its first parent is the target branch.
let baseline = committed
if (check && process.env.GITHUB_EVENT_NAME === 'pull_request') {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  const file = 'lib/errors/catalog.json'
  if (git('ls-tree', 'HEAD^1', '--', file)) baseline = JSON.parse(git('show', `HEAD^1:${file}`))
}
for (const { code, name } of baseline) {
  assert.equal(catalog.find((entry) => entry.code === code)?.name, name, `Removed or reassigned U${code}`)
}
assert(catalog.length, 'Missing SDK error codes')
assert.equal(new Set(catalog.map(({ code }) => code)).size, catalog.length, 'Duplicate error codes')
assert.equal(new Set(catalog.map(({ name }) => name)).size, catalog.length, 'Duplicate error names')
const expected = new Set()
for (const { code, name, message } of catalog) {
  assert(
    Number.isSafeInteger(code) && code > 0 && /^[A-Z][A-Z0-9_]+$/.test(name) && message?.trim(),
    `Invalid U${code}`,
  )
  for (const locale of errorLocales) {
    expected.add(locale === 'en-US' ? `${code}.mdx` : `${code}.${locale}.mdx`)
  }
}
const files = readdirSync(resolve(root, 'content/errors')).filter((file) => file.endsWith('.mdx'))
assert.deepEqual(new Set(files), expected, 'Missing translations or unknown SDK error pages')
if (!check) {
  const result = await format(target, JSON.stringify(catalog))
  assert.deepEqual(result.errors, [])
  writeFileSync(target, result.code)
}
console.log(`Verified ${catalog.length} SDK errors and ${files.length} localized pages`)
