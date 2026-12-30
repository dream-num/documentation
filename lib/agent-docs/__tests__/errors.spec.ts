import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalog } from '../../errors/catalog'
import { guides } from '../../errors/guides'
import { codes } from '../../errors/lookup'
import { errorDetailMarkdown, errorIndexMarkdown, searchErrorDocs } from '../errors'
import { readMarkdownSection } from '../section'

test('agent indexes link to each public diagnostic once, under its package, in the requested content language', () => {
  for (const locale of ['en-US', 'zh-CN', 'ja-JP'] as const) {
    const index = errorIndexMarkdown(locale, 'https://docs.univer.ai')
    const links = [...index.matchAll(/^- \[(U\d{5})\]\(([^)]+)\)/gm)]
    assert.deepEqual(links.map(([, code]) => code).toSorted(), codes.toSorted())
    for (const [, code, url] of links) {
      const prefix = locale === 'zh-CN' ? '/zh-CN' : ''
      assert.equal(url, `https://docs.univer.ai${prefix}/errors/${code}.md`)
    }
    const section = readMarkdownSection(index, 'univerjs-sheets')?.lines.join('\n')
    assert.ok(section && section.includes('U11001'))
    assert.ok(!section.includes('U10036'))
  }
})

test('agent search returns public identifiers and never echoes the input log or invents unknown IDs', () => {
  const matches = searchErrorDocs('private-value [u10036] U99999 U10036 U11001', 'zh-CN')
  assert.deepEqual(
    matches.map(({ url }) => url),
    ['/errors/U10036', '/errors/U11001'],
  )
  assert.ok(!JSON.stringify(matches).includes('private-value'))
  assert.deepEqual(searchErrorDocs('U99999', 'en-US'), [])
  const sheets = searchErrorDocs('@univerjs/sheets', 'en-US')
  assert.ok(sheets.length && sheets.every(({ diagnostic }) => diagnostic.package === '@univerjs/sheets'))
  for (const query of ['UniverError.Report.Plugin.VersionMismatch', 'package.json', '插件包版本不一致']) {
    assert.ok(searchErrorDocs(query, 'en-US').some(({ diagnostic }) => diagnostic.code === 'U10036'))
  }
  assert.ok(searchErrorDocs('FWorksheet.getRange()', 'zh-CN').some(({ diagnostic }) => diagnostic.code === 'U11001'))
})

test('the fix, actual outcome and examples can be read independently without mixing broken and corrected code', () => {
  for (const code of codes) {
    const guide = guides[code]
    for (const language of ['en', 'zh'] as const) {
      const locale = language === 'zh' ? 'zh-CN' : 'en-US'
      const { markdown, diagnostic } = errorDetailMarkdown(locale, code)
      const section = (id: string) => readMarkdownSection(markdown, id)?.lines.slice(2).join('\n')
      assert.equal(section('fix'), guide[language].fix, code)
      assert.equal(section('cause'), guide[language].why, code)
      const text = guide[language]
      if (catalog[code].action === 'report') {
        assert.equal(diagnostic.action, 'Report')
        assert.ok('outcome' in text && section('outcome') === text.outcome, code)
      } else {
        assert.equal(diagnostic.action, 'Fail')
        assert.ok(section('catch') || section('outcome'), code)
      }
      if ('checks' in guide) {
        assert.ok(section('checks')?.includes(guide.checks[language][0]))
        assert.equal(section('after'), undefined)
      } else {
        for (const key of ['before', 'after'] as const) {
          const fence: string = 'language' in guide ? guide.language : 'tsx'
          assert.equal(section(key), `\`\`\`${fence}\n${guide[key]}\n\`\`\``, code)
        }
      }
    }
  }
})
