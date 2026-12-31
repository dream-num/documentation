// node scripts/sync-diagnostics.mjs [--check] [path/to/univer-pro]
import assert from 'node:assert/strict'
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { format } from 'oxfmt'
import { isAsExpression, isObjectLiteralExpression, isSatisfiesExpression, isStringLiteral } from 'tsrs/ast'
import { API } from 'tsrs/sync'
import { guides } from '../lib/errors/guides.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pro = resolve(process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? resolve(root, '../univer-pro'))
const target = resolve(root, 'lib/errors/catalog.ts')
const api = new API()
const owners = new Map()
const codes = new Set()
const ranges = new Map()
const catalog = {}

function properties(node) {
  while (isAsExpression(node) || isSatisfiesExpression(node)) node = node.expression
  assert(isObjectLiteralExpression(node), 'Expected a literal diagnostic definition')
  return node.properties.map((prop) => [prop.name.getText(), prop.initializer])
}

function literal(property) {
  assert(property && isStringLiteral(property), 'Expected a string literal')
  return property.text
}

function collect(file) {
  const manifest = JSON.parse(readFileSync(resolve(dirname(file), '../../package.json'), 'utf8'))
  const owner = manifest.name
  assert(
    !manifest.private && manifest.publishConfig?.access === 'public',
    `Non-public package defines error codes: ${owner}`,
  )
  const parsed = api.createSourceFileFromFile(file)
  try {
    const declaration = parsed.sourceFile.statements
      .flatMap((statement) => statement.declarationList?.declarations ?? [])
      .find((item) => item.name.getText() === 'groups')
    assert(declaration, `Missing groups in ${owner}`)
    for (const [module, members] of properties(declaration.initializer)) {
      assert(!owners.has(module), `Duplicate module ${module} in ${owner} and ${owners.get(module)}`)
      owners.set(module, owner)
      for (const [member, definition] of properties(members)) {
        const fields = Object.fromEntries(properties(definition))
        const code = literal(fields.code)
        const action = literal(fields.action)
        assert.match(code, /^U[1-9]\d{4}$/)
        const isCore = owner === '@univerjs/core'
        const prefix = code.slice(0, isCore ? 3 : 4)
        assert.equal(code.startsWith('U10'), isCore, `Wrong owner of ${code}`)
        assert(Number(code.slice(prefix.length)) > 0, `Reserved code ${code}`)
        assert(!ranges.has(prefix) || ranges.get(prefix) === owner, `Overlapping ranges at ${code}`)
        ranges.set(prefix, owner)
        assert(['fail', 'report'].includes(action), code)
        assert(!codes.has(code), `Duplicate code ${code}`)
        codes.add(code)
        // Never evaluate SDK source or export formatters, paths, private arguments or unlisted entries.
        if (Object.hasOwn(guides, code)) {
          catalog[code] = { owner, member: `${module}.${member}`, action, summary: literal(fields.summary) }
        }
      }
    }
  } finally {
    parsed.dispose()
  }
}

try {
  for (const cwd of [resolve(pro, 'submodules/univer'), pro]) {
    for (const file of globSync(
      [
        'packages/*/src/error/diagnostics.ts',
        'presets/packages/*/src/error/diagnostics.ts',
        'presets/src/error/diagnostics.ts',
        'common/*/src/error/diagnostics.ts',
        'packages-experimental/*/src/error/diagnostics.ts',
      ],
      { cwd },
    )) {
      // Pro publishes only packages/* and presets/packages/* to npm, even for manifests with public access.
      if (cwd === pro) {
        assert(/^(?:presets\/)?packages\//.test(file), `Error definitions outside the public npm release: ${file}`)
      }
      collect(resolve(cwd, file))
    }
  }
} finally {
  api.close()
}

assert.deepEqual([...codes].toSorted(), Object.keys(guides).toSorted(), 'Each definition requires a public guide')
assert.deepEqual(
  Object.keys(catalog).toSorted(),
  Object.keys(guides).toSorted(),
  'Missing definition for a documented code',
)
// Require actionable public help in each language before a code becomes searchable.
for (const [code, guide] of Object.entries(guides)) {
  assert(guide.api.trim(), `Missing API for ${code}`)
  for (const lang of ['zh', 'en']) {
    const { title, why, fix } = guide[lang]
    assert(title.trim() && why.trim() && fix.trim(), `Incomplete ${lang} guide for ${code}`)
    assert.notEqual(why.trim(), fix.trim(), `Repeated cause and fix for ${code} (${lang})`)
  }
  if ('checks' in guide) {
    const { zh, en } = guide.checks
    assert.equal(zh.length, en.length, `Unmatched troubleshooting steps for ${code}`)
    assert(zh.length >= 2 && [...zh, ...en].every((step) => step.trim()), `Incomplete steps for ${code}`)
  } else {
    const snippets = [guide.before, guide.after].map((snippet) =>
      snippet.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '').trim(),
    )
    assert(snippets.every(Boolean), `Missing code or comment-only example for ${code}`)
    assert.notEqual(snippets[0], snippets[1], `Identical before and after examples for ${code}`)
  }
}

const sorted = Object.fromEntries(Object.entries(catalog).toSorted(([a], [b]) => a.localeCompare(b)))
const { code, errors } = await format(
  target,
  `// Generated by scripts/sync-diagnostics.mjs\nexport const catalog = ${JSON.stringify(sorted)} as const\n`,
  { semi: false, singleQuote: true, printWidth: 120 },
)
assert.equal(errors.length, 0)
if (process.argv.includes('--check'))
  assert.equal(readFileSync(target, 'utf8'), code, 'Refresh the diagnostics catalog')
else writeFileSync(target, code)
console.log(`Verified ${Object.keys(catalog).length} public diagnostics`)
