import type { Locale } from '@/i18n/routing'
import type { DiagnosticCode } from '@/lib/errors/lookup'
import { getAgentMarkdownPath } from '@/lib/agent-docs/links'
import { catalog } from '@/lib/errors/catalog'
import { guides } from '@/lib/errors/guides'
import { errorLanguage, errorLocale, getErrorLabels } from '@/lib/errors/labels'
import { codes, findCodes, knownCode } from '@/lib/errors/lookup'
import { getErrorSections } from '@/lib/errors/sections'

function diagnostic(code: DiagnosticCode) {
  const { action, member, owner } = catalog[code]
  const behavior = action === 'fail' ? 'Fail' : 'Report'
  return {
    code,
    action: behavior,
    member: `UniverError.${behavior}.${member}`,
    package: owner,
    api: guides[code].api,
    status: 'preview',
  } as const
}

export type ErrorDiagnostic = ReturnType<typeof diagnostic>

export function searchErrorDocs(query: string, lang: Locale) {
  const language = errorLanguage(lang)
  const term = query.trim().replace(/\(\)$/, '')
  if (!term) return []
  const owner = term.toLowerCase()
  const exactPackage = owner.startsWith('@') && codes.some((code) => catalog[code].owner === owner)
  return findCodes(term, (code) => {
    const guide = guides[code]
    return [guide.api, guide.en.title, guide.zh.title].join('\n')
  })
    .filter(knownCode)
    .filter((code) => !exactPackage || catalog[code].owner === owner)
    .map((code) => {
      const info = diagnostic(code)
      const guide = guides[code][language]
      const url = `/errors/${code}`
      return {
        source: 'errors' as const,
        id: `errors:${url}`,
        url,
        title: `${code} · ${guide.title}`,
        content: guide.why,
        breadcrumbs: [info.package, info.action],
        diagnostic: info,
      }
    })
}

export function errorIndexMarkdown(lang: Locale, origin: string) {
  const labels = getErrorLabels(lang)
  const language = errorLanguage(lang)
  const template = getAgentMarkdownPath(errorLocale(lang), '/errors/{code}')
  const stop = language === 'zh' ? '。' : '. '
  const lines = [
    language === 'zh'
      ? `已知错误码时，直接读取对应的 Markdown，地址为 \`${origin}${template}\`。只需提供错误码，请勿发送完整日志或文档数据。`
      : `If you know the code, read its Markdown at \`${origin}${template}\`. Send only the code. Keep logs and document data local.`,
    '',
    language === 'zh'
      ? '通过 MCP 查询时，可用 `get_doc` 读取 `/errors/{code}#fix`，或用 `search_docs` 在 `errors` 范围内查找接口、错误成员或 npm 包。'
      : 'With MCP, use `get_doc` on `/errors/{code}#fix` for the fix alone. Use `search_docs` with scope `errors` to find an API, member or npm package.',
    '',
    `- ${labels.version} · ${labels.preview}`,
    `- \`Fail\` · ${labels.fail}${stop}${labels.effects.fail}`,
    `- \`Report\` · ${labels.report}${stop}${labels.effects.report}`,
  ]
  for (const [owner, entries] of Map.groupBy(codes, (code) => catalog[code].owner)) {
    lines.push('', `## \`${owner}\` [#${owner.slice(1).replace('/', '-')}]`, '')
    for (const code of entries) {
      const { member, api } = diagnostic(code)
      const path = getAgentMarkdownPath(errorLocale(lang), `/errors/${code}`)
      lines.push(`- [${code}](${origin}${path}) ${guides[code][language].title} · \`${member}\` · \`${api}\``)
    }
  }
  return lines.join('\n')
}

export function errorDetailMarkdown(lang: Locale, code: DiagnosticCode) {
  const language = errorLanguage(lang)
  const labels = getErrorLabels(lang)
  const info = diagnostic(code)
  const example = guides[code]
  const guide = example[language]
  const lines = [
    `- \`${info.member}\``,
    `- npm · \`${info.package}\``,
    `- ${labels.api} · \`${info.api}\``,
    `- ${labels.behavior} · \`${info.action}\` · ${labels[catalog[code].action]}`,
    `- ${labels.version} · ${labels.preview}`,
  ]
  for (const { id, heading, text } of getErrorSections(lang, code)) {
    lines.push('', `## ${heading} [#${id}]`, '', text)
  }
  if ('checks' in example) {
    lines.push(
      '',
      `## ${labels.checks} [#checks]`,
      '',
      ...example.checks[language].map((step, i) => `${i + 1}. ${step}`),
    )
  } else {
    const syntax = 'language' in example ? example.language : 'tsx'
    for (const key of ['before', 'after'] as const) {
      lines.push('', `## ${labels[key]} [#${key}]`, '', `\`\`\`${syntax}`, example[key], '```')
    }
  }
  return { title: `${code} · ${guide.title}`, markdown: lines.join('\n'), diagnostic: info }
}
