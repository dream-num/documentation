import { globSync, readFileSync } from 'node:fs'
import * as ts from 'tsrs/ast'
import { API } from 'tsrs/sync'
import catalog from '../lib/tools/plugin-catalog.json' with { type: 'json' }

const packages = new Set(
  Object.values(catalog.plugins)
    .filter((plugin) => plugin.locale)
    .map((plugin) => plugin.package),
)
packages.add('@univerjs/design')
const errors = []
let checked = 0

function property(object, key) {
  return object?.properties?.find((item) => item.name?.getText() === key)?.initializer
}

function checkExample(code, location, owner) {
  const required = new Set()
  const imports = new Map()
  const bindings = new Map()
  let usesPresets = false
  const variables = new Map()
  const registered = new Map()
  const report = (message) => errors.push(`${location}: ${message}`)
  const requirePack = (pkg) => {
    if (pkg === '@univerjs/ui') required.add('@univerjs/design')
    if (packages.has(pkg) || pkg?.startsWith('@univerjs/preset-')) required.add(pkg)
  }
  // A complete browser setup must also cover plugins automatically registered by the SDK.
  // Feature snippets and package references may rely on an existing editor.
  const complete = code.includes('new Univer(') && /\bUniver(?:Mobile)?UIPlugin\b/.test(code)
  const seen = new Set()
  function checkPlugin(symbol) {
    if (seen.has(symbol)) return
    seen.add(symbol)
    const plugin = catalog.plugins[symbol]
    requirePack(bindings.get(symbol) ?? plugin?.package)
    if (complete) for (const dependency of plugin?.dependencies ?? []) checkPlugin(dependency)
  }
  if (owner) requirePack(owner)
  // A CDN script creates a UMD global instead of an ES module binding.
  for (const [, pkg, tag] of code.matchAll(
    /(@univerjs(?:-pro)?\/[\w-]+)(?:@[\d.]+)?\/lib\/umd\/locale\/([\w-]+)\.js/g,
  )) {
    const global = (pkg.slice(1).replace('univerjs', 'univer') + '-' + tag)
      .split(/[-/]/)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join('')
    imports.set(global, { pkg, tag })
  }
  function register(key, value) {
    if (!key || !value) return
    if (ts.isCallExpression(value) && value.expression.getText() === 'mergeLocales') {
      for (const arg of value.arguments) register(key, arg)
    } else if (ts.isArrayLiteralExpression(value)) {
      for (const item of value.elements) register(key, item)
    } else if (ts.isIdentifier(value)) {
      const entry = imports.get(value.text)
      if (entry) {
        const expected = 'LocaleType.' + entry.tag.toUpperCase().replace('-', '_')
        if (key !== expected && key !== entry.tag) report(`${value.text} belongs under ${expected}, found ${key}`)
        registered.set(value.text, entry.pkg)
      } else if (imports.size) report(`Unknown language pack ${value.text}`)
    }
  }
  function checkPlugins(list) {
    for (const plugin of list?.elements ?? []) {
      const symbol = (plugin.elements?.[0] ?? plugin).getText()
      checkPlugin(symbol)
    }
  }
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.initializer) variables.set(node.name.getText(), node.initializer)
    if (ts.isImportDeclaration(node)) {
      const path = node.moduleSpecifier.text
      const match = /^(@univerjs(?:-pro)?\/[\w-]+)\/(locales?)\/([\w-]+)$/.exec(path)
      const local = node.importClause?.name?.text
      if (match && local) {
        const [, pkg, folder, tag] = match
        if (folder !== (pkg.startsWith('@univerjs/preset-') ? 'locales' : 'locale'))
          report(`Incorrect import path ${path}`)
        if (imports.has(local)) report(`Duplicate locale binding ${local}`)
        imports.set(local, { pkg, tag })
      }
      for (const item of node.importClause?.namedBindings?.elements ?? []) {
        bindings.set(item.name.text, path.replace(/\/worker$/, ''))
      }
    }
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const name = node.expression.getText()
      const [first, second] = node.arguments ?? []
      if (name.endsWith('.registerPlugin') && first) {
        const symbol = first.getText()
        checkPlugin(symbol)
      }
      if (name.endsWith('.registerPlugins')) checkPlugins(first)
      if (name.endsWith('.loadLocales')) register(first?.text ?? first?.getText(), second)
      if (name === 'createUniver' || name === 'Univer') {
        const options = variables.get(first?.getText()) ?? first
        if (name === 'createUniver' && property(options, 'presets')?.elements?.length) usesPresets = true
        checkPlugins(property(options, 'plugins'))
        const active = property(options, 'locale')
        const entries = property(options, 'locales')?.properties ?? []
        for (const entry of entries) {
          const key = entry.name?.expression ?? entry.name
          register(key?.text ?? key?.getText(), entry.initializer)
        }
        if (
          entries.length &&
          imports.size &&
          !entries.some((item) => (item.name?.expression ?? item.name)?.getText() === active?.getText())
        )
          report('Active locale does not match the locales map')
      }
      const preset = bindings.get(name)
      if (preset?.startsWith('@univerjs/preset-')) requirePack(preset)
    }
    node.forEachChild(visit)
  }
  const source = api.createSourceFile('example.tsx', code)
  try {
    visit(source.sourceFile)
  } finally {
    source.dispose()
  }
  if (usesPresets && !registered.size) report('Register the preset packs in locales')
  if (!imports.size && !required.size) return
  checked++
  const used = new Set(registered.values())
  for (const pkg of required) if (!used.has(pkg)) report(`Missing locale registration for ${pkg}`)
  for (const alias of imports.keys()) if (!registered.has(alias)) report(`Unused locale import ${alias}`)
}

const api = new API()
try {
  for (const file of globSync('content/{guides,reference}/**/*.mdx')) {
    const text = readFileSync(file, 'utf8')
    const download = text.match(/<a href="(\/assets\/examples\/cdn\/[\w.-]+\.html)" download=/)?.[1]
    if (download && !text.includes(readFileSync('public' + download, 'utf8').trim()))
      errors.push(file + ': CDN example differs from ' + download)
    for (const [, pkg, fields] of text.matchAll(/client: '(@univerjs(?:-pro)?\/[\w-]+)'([^}]*)}/g)) {
      if (packages.has(pkg) && !fields.includes(`locale: '${pkg}/locale/`))
        errors.push(`${file}: Missing metadata locale for ${pkg}`)
    }
    const owner = file.includes('/reference/packages/')
      ? /^title: ['"]?(@univerjs(?:-pro)?\/[\w-]+)/m.exec(text)?.[1]
      : undefined
    // Installation guides split imports and construction across consecutive steps.
    const body = text.replace(/<Steps>[\s\S]*?<\/Steps>/g, (steps) => {
      if (!steps.includes('new Univer(')) return steps
      const parts = [...steps.matchAll(/^ *```(?:ts|typescript)\b[^\n]*\n([\s\S]*?)^ *```/gm)]
      return '```ts\n' + parts.map((part) => part[1]).join('\n') + '\n```'
    })
    let installation = ''
    const starter = /\/methods\/create-univer(?:\.[\w-]+)?\.mdx$/.test(file)
    let first = true
    for (const match of body.matchAll(/^[ \t]*```([^\n]*)\n([\s\S]*?)^[ \t]*```/gm)) {
      const [, language, raw] = match
      const setup = /\b(?:new Univer|createUniver|loadLocales)\(/.test(raw)
      const registers = /\.registerPlugins?\(/.test(raw)
      const addOn = registers && (/import .*Plugin.* from ['"]@univerjs/.test(raw) || installation)
      if (!(first && owner) && !setup && !addOn) continue
      if (starter && first && (!raw.includes('createUniver(') || !raw.includes('/locales/')))
        errors.push(`${file}: Missing createUniver setup`)
      let code = raw.replace(/^.*\[!code --\].*$/gm, '')
      if (/^(vue|astro|html)/.test(language)) {
        const scripts = [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
        code =
          scripts.map((m) => m[1]).join('\n') +
          '\n' +
          [...code.matchAll(/<script src="([^"]+)"/g)].map((m) => '// ' + m[1]).join('\n')
      }
      // Batch and mobile registration snippets replace part of the preceding desktop setup.
      if (file.includes('/installation/') && registers) {
        if (code.includes('new Univer(') && code.includes('UniverUIPlugin')) installation = code
        else if (!code.includes('new Univer(')) code = installation + '\n' + code
      }
      const location = file + ':' + body.slice(0, match.index).split('\n').length
      checkExample(code, location, first ? owner : undefined)
      first = false
    }
    if (first && (starter || packages.has(owner) || owner?.startsWith('@univerjs/preset-')))
      errors.push(`${file}: Missing setup example for ${owner ?? 'createUniver'}`)
  }
} finally {
  api.close()
}
if (!checked) throw new Error('No locale examples found')
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
console.log(`Checked ${checked} locale examples, ${errors.length} errors`)
