import { createHash } from 'node:crypto'
import { flattenTree } from 'fumadocs-core/page-tree'
import type { Locale } from '@/i18n/routing'
import type { ErrorDiagnostic } from '@/lib/agent-docs/errors'
import type { AgentDocsCollection, MdxCollection } from '@/lib/agent-docs/links'
import { isAppLocale } from '@/i18n/locale-config'
import { routing } from '@/i18n/routing'
import { errorDetailMarkdown, errorIndexMarkdown } from '@/lib/agent-docs/errors'
import {
  agentDocsCollections,
  mdxCollections,
  getAgentDocsRawSourceUrl,
  getAgentDocsSourceUrl,
  getAgentMarkdownPath,
} from '@/lib/agent-docs/links'
import { browserSetupGuidance } from '@/lib/agent-docs/setup'
import { projectMarkdownContainers } from '@/lib/docs/markdown-containers'
import { errorLocale, getErrorLabels } from '@/lib/errors/labels'
import { codes, knownCode } from '@/lib/errors/lookup'
import { resolveGuideContentSlug } from '@/lib/guides/content-placements'
import { getContentLocale, withLocale } from '@/lib/locale-path'
import { ai, blog, getActiveBlogPage, getActiveBlogPages, guides, overview, reference, server } from '@/lib/source'
import guidesMeta from '../../content/guides/meta.json'
import packageJson from '../../package.json'

interface IAgentDocsRequest {
  asset: string[]
  lang: string
}

interface IAgentDocsArtifact {
  body: string
  canonicalPath: string
  contentLanguage: Locale
  contentType: 'text/markdown; charset=utf-8' | 'text/plain; charset=utf-8'
  describedByPath: string
  diagnostic?: ErrorDiagnostic
  digest: string
  humanPath?: string
  sourceUrl?: string
}

interface IAgentDocsPublication {
  publish: (request: IAgentDocsRequest) => Promise<IAgentDocsArtifact | undefined>
}

type GuidesPage = (typeof guides)['$inferPage']
type ReferencePage = (typeof reference)['$inferPage']
type AgentDocsPage = GuidesPage | ReferencePage

type AgentDocsTarget =
  | {
      kind: 'full'
    }
  | {
      collection?: AgentDocsCollection
      kind: 'index'
    }
  | {
      collection: AgentDocsCollection
      kind: 'page'
      slug: string[]
    }

const AGENT_IMAGE_SOURCE = 'agent-image:'
const DOCS_ORIGIN = 'https://docs.univer.ai'
const MARKDOWN_LINK_DESTINATION = /(\]\()([^\s)]+)([^)]*\))/g
const MARKDOWN_IMAGE_DESTINATION = /(!\[[^\]]*\]\()([^\s)]+)([^)]*\))/g
const MARKDOWN_DELIMITER_ENTITY = /&#x(?:60|2a);/i
const RAW_MDX_COMMENT = /\{\/\*|\*\/\}/
const RAW_MDX_ELEMENT = /<\/?[A-Z][A-Za-z0-9.]*(?:\s|\/?>)/

function renderTaskGuidance(lang: Locale) {
  return [
    '## Choose a reading path',
    '',
    `- ${browserSetupGuidance[lang]}`,
    `- Read the [installation guide](${DOCS_ORIGIN}${withLocale(lang, '/guides/sheets/getting-started/installation.md')}). Start with the core preset for desktop Sheets and Docs. For other products and mobile UI, check the supported plugin setup.`,
    `- API lookup: search the exact [Facade member](${DOCS_ORIGIN}${withLocale(lang, '/reference/facade.md')}), then read the returned page and anchor with get_doc. Check the owning package, runtime, signature and example against the installed SDK.`,
    `- For SDK errors, read the Markdown for the exact code, for example [U10036](${DOCS_ORIGIN}${getAgentMarkdownPath(errorLocale(lang), '/errors/U10036')}). With MCP, call get_doc on /errors/{code} or search_docs with scope errors. Send only the code or API name. Check the documented outcome before deciding how to handle the error.`,
    `- Shared editing: start with the [Server SDK collaboration quick start](${DOCS_ORIGIN}${withLocale(lang, '/server/collaboration/quick-start.md')}). Follow the matching client and server example to check identity, storage and synchronization in two sessions.`,
    `- Agent operations: use the [AI SDK content operations example](${DOCS_ORIGIN}${withLocale(lang, '/ai/content-operations.md')}#range-example). Identify the Unit, inspect the target, apply the edit, then read it back. Shared revisions and Worktree require collaboration.`,
    '',
  ].join('\n')
}

function isAgentDocsCollection(value: string): value is AgentDocsCollection {
  return agentDocsCollections.includes(value as AgentDocsCollection)
}

function parseTarget(asset: string[]): AgentDocsTarget | undefined {
  if (asset.some((segment) => !segment || segment === '.' || segment === '..' || segment.includes('/'))) {
    return undefined
  }

  if (asset.length === 1 && asset[0] === 'llms.txt') {
    return { kind: 'index' }
  }

  if (asset.length === 1 && asset[0] === 'llms-full.txt') {
    return { kind: 'full' }
  }

  if (asset.length === 2 && isAgentDocsCollection(asset[0]) && asset[1] === 'llms.txt') {
    return { collection: asset[0], kind: 'index' }
  }

  if (asset.length === 1 && asset[0].endsWith('.md')) {
    const collection = asset[0].slice(0, -3)
    if (!isAgentDocsCollection(collection)) return undefined
    return { collection, kind: 'page', slug: [] }
  }

  const [collection, ...slug] = asset
  const lastSegment = slug.at(-1)
  if (!collection || !isAgentDocsCollection(collection) || !lastSegment?.endsWith('.md')) {
    return undefined
  }

  slug[slug.length - 1] = lastSegment.slice(0, -3)
  if (slug.some((segment) => !segment)) return undefined
  return { collection, kind: 'page', slug }
}

function getPages(collection: MdxCollection, lang: Locale): AgentDocsPage[] {
  switch (collection) {
    case 'blog':
      return getActiveBlogPages(lang)
    case 'overview':
      return overview.getPages(lang)
    case 'server':
      return server.getPages(lang)
    case 'ai':
      return ai.getPages(lang)
    case 'guides':
      return guides.getPages(lang)
    case 'reference':
      return reference.getPages(lang)
  }
}

function getPage(collection: MdxCollection, slug: string[], lang: Locale): AgentDocsPage | undefined {
  switch (collection) {
    case 'blog':
      return getActiveBlogPage(slug, lang)
    case 'overview':
      return overview.getPage(slug, lang)
    case 'server':
      return server.getPage(slug, lang)
    case 'ai':
      return ai.getPage(slug, lang)
    case 'guides':
      return guides.getPage(resolveGuideContentSlug(slug), lang)
    case 'reference':
      return reference.getPage(slug, lang)
  }
}

function resolveHref(collection: MdxCollection, href: string, page: AgentDocsPage) {
  switch (collection) {
    case 'blog':
      return blog.resolveHref(href, page as typeof blog.$inferPage)
    case 'overview':
      return overview.resolveHref(href, page as GuidesPage)
    case 'server':
      return server.resolveHref(href, page as GuidesPage)
    case 'ai':
      return ai.resolveHref(href, page as GuidesPage)
    case 'guides':
      return guides.resolveHref(href, page as GuidesPage)
    case 'reference':
      return reference.resolveHref(href, page as ReferencePage)
  }
}

function getCollectionIndexPath(lang: Locale, collection: AgentDocsCollection) {
  return withLocale(lang, `/${collection}/llms.txt`)
}

function getRootIndexPath(lang: Locale) {
  return withLocale(lang, '/llms.txt')
}

function getRootFullPath(lang: Locale) {
  return withLocale(lang, '/llms-full.txt')
}

function getDigest(body: string) {
  return `"${createHash('sha256').update(body).digest('base64url')}"`
}

function oneLine(value: string | undefined) {
  return value?.replace(/\s+/g, ' ').trim()
}

async function renderIndexPageEntry(lang: Locale, page: AgentDocsPage) {
  let description = oneLine(page.data.description)
  if (!description) {
    const raw = await page.data.getText('raw')
    const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    // A lead paragraph can follow imports or a feature's package metadata.
    const lead = projectMarkdownContainers(body, 'omit')
      .replace(/<MetaData\b[\s\S]*?\/>/g, '')
      .replace(/^import [^\n]*$/gm, '')
      .trimStart()
    const paragraph = lead.split(/\n\s*\n/, 1)[0]
    if (/^[\p{L}*`[]/u.test(paragraph) && !/^(`{3}|\[!)/.test(paragraph)) {
      const excerpt = oneLine(paragraph.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))
      if (excerpt) description = excerpt.length > 180 ? `${excerpt.slice(0, 179)}…` : excerpt
    }
    if (!description) {
      const topics = [...body.matchAll(/^#{2,3} (.+?)(?: \[#.*?\])?$/gm)].slice(0, 3).map((match) => match[1])
      description = topics.length ? topics.join(' · ') : undefined
      if (!description && page.url.includes('/packages/presets/')) {
        const factory = body.match(/import \{ (Univer\w+Preset) \} from/)?.[1]
        if (factory) description = `Configure \`${factory}()\` in the browser editor's presets array.`
      }
    }
  }
  const contentLocale = getContentLocale(page.path)
  const fallback = contentLocale === lang ? '' : ` _(content in ${contentLocale})_`
  const product = page.url.match(/\/guides\/(sheets|docs|slides|boards|bases|pdfs)\//)?.[1]
  const title = product
    ? `${product === 'pdfs' ? 'PDFs' : product[0].toUpperCase() + product.slice(1)} · ${page.data.title}`
    : page.data.title
  return `- [${title}](${DOCS_ORIGIN}${getAgentMarkdownPath(lang, page.url)})${description ? `: ${description}` : ''}${fallback}`
}

function restoreMarkdownDelimiters(markdown: string) {
  // fumadocs-core 16.14.5 drops handler `peek` metadata while stringifying,
  // which encodes otherwise balanced Markdown delimiters as HTML entities.
  return markdown.replace(/&#x60;/gi, '`').replace(/&#x2a;/gi, '*')
}

function demoteBodyHeadings(markdown: string) {
  let fence: { length: number; marker: '`' | '~' } | undefined

  return markdown
    .split('\n')
    .map((line) => {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
      if (fenceMatch) {
        const marker = fenceMatch[1][0] as '`' | '~'
        if (!fence) fence = { length: fenceMatch[1].length, marker }
        else if (fence.marker === marker && fenceMatch[1].length >= fence.length) fence = undefined
        return line
      }

      return fence ? line : line.replace(/^# /, '## ')
    })
    .join('\n')
    .trim()
}

function rewriteInternalHref(href: string, lang: Locale, collection: MdxCollection, page: AgentDocsPage) {
  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return href

  let candidate = href
  if (href.startsWith('http://') || href.startsWith('https://')) {
    const url = new URL(href)
    if (url.origin !== DOCS_ORIGIN) return href
    candidate = `${url.pathname}${url.search}${url.hash}`
  } else if (href.startsWith('./') || href.startsWith('../')) {
    candidate = resolveHref(collection, href, page)
  }

  const match = candidate.match(/^([^?#]+)(\?[^#]*)?(#.*)?$/)
  if (!match) return href
  const [, pathname, search = '', hash = ''] = match
  const absolutePathname = pathname.startsWith('/') ? pathname : `/${pathname}`
  const unlocalizedPath = routing.locales.reduce(
    (value, locale) => value.replace(new RegExp(`^/${locale}(?=/|$)`), '') || '/',
    absolutePathname,
  )
  const withoutSourceExtension = unlocalizedPath.replace(/\.mdx?$/, '').replace(/\/+$/, '')
  const [, collectionSegment, ...slug] = withoutSourceExtension.split('/')
  const targetCollection = agentDocsCollections.find((name) => name === collectionSegment)
  if (!targetCollection) return href
  if (slug.length === 1 && slug[0] === 'llms.txt') {
    return `${DOCS_ORIGIN}${getCollectionIndexPath(lang, targetCollection)}${search}${hash}`
  }
  if (targetCollection === 'errors') {
    const target = resolveErrorPage(lang, slug)
    if (!target) throw new Error(`Unknown error page in ${page.path}: ${href}`)
    return `${DOCS_ORIGIN}${getAgentMarkdownPath(target.contentLanguage, target.url)}${search}${hash}`
  }
  const targetPage = getPage(targetCollection, slug, lang)
  if (!targetPage) {
    throw new Error(`Agent Markdown found a broken internal link in ${page.path}: ${href}`)
  }

  const markdownPath = getAgentMarkdownPath(lang, targetPage.url)
  return `${DOCS_ORIGIN}${markdownPath}${search}${hash}`
}

function rewriteInternalLinks(markdown: string, lang: Locale, collection: MdxCollection, page: AgentDocsPage) {
  return markdown.replace(
    MARKDOWN_LINK_DESTINATION,
    (_match, prefix: string, href: string, suffix: string) =>
      `${prefix}${rewriteInternalHref(href, lang, collection, page)}${suffix}`,
  )
}

function rewriteImageSources(markdown: string, collection: MdxCollection, page: AgentDocsPage) {
  const sourceDirectory = page.path.includes('/') ? page.path.slice(0, page.path.lastIndexOf('/') + 1) : ''
  const baseUrl = getAgentDocsRawSourceUrl(collection, sourceDirectory)

  return markdown.replace(MARKDOWN_IMAGE_DESTINATION, (_match, prefix: string, href: string, suffix: string) => {
    if (!href.startsWith(AGENT_IMAGE_SOURCE)) return `${prefix}${href}${suffix}`
    const source = decodeURIComponent(href.slice(AGENT_IMAGE_SOURCE.length))
    return `${prefix}${new URL(source, source.startsWith('/assets/') ? DOCS_ORIGIN : baseUrl).href}${suffix}`
  })
}

function removeInlineCode(line: string) {
  let delimiterLength = 0
  let result = ''

  for (let index = 0; index < line.length; index += 1) {
    if (line[index] !== '`') {
      if (delimiterLength === 0) result += line[index]
      continue
    }

    let end = index + 1
    while (line[end] === '`') end += 1
    const runLength = end - index
    if (delimiterLength === 0) delimiterLength = runLength
    else if (runLength === delimiterLength) delimiterLength = 0
    index = end - 1
  }

  return result
}

function inspectMarkdownStructure(markdown: string) {
  let fence: { length: number; marker: '`' | '~' } | undefined
  let h1Count = 0
  let rawMdx: string | undefined

  for (const line of markdown.split('\n')) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0] as '`' | '~'
      if (!fence) fence = { length: fenceMatch[1].length, marker }
      else if (fence.marker === marker && fenceMatch[1].length >= fence.length) fence = undefined
      continue
    }

    if (fence) continue
    if (line.startsWith('# ')) h1Count += 1
    const visibleLine = removeInlineCode(line)
    if (RAW_MDX_COMMENT.test(visibleLine) || RAW_MDX_ELEMENT.test(visibleLine)) rawMdx = line
  }

  return { h1Count, rawMdx }
}

function validatePageBody(body: string, canonicalPath: string) {
  if (!body.trim()) throw new Error(`Agent Markdown generated an empty page for ${canonicalPath}`)
  if (body.includes('\0')) throw new Error(`Agent Markdown left a placeholder in ${canonicalPath}`)
  if (body.includes(AGENT_IMAGE_SOURCE)) throw new Error(`Agent Markdown left an unresolved image in ${canonicalPath}`)
  if (MARKDOWN_DELIMITER_ENTITY.test(body)) {
    throw new Error(`Agent Markdown left an encoded Markdown delimiter in ${canonicalPath}`)
  }
  const { h1Count, rawMdx } = inspectMarkdownStructure(body)
  if (rawMdx) throw new Error(`Agent Markdown left raw MDX in ${canonicalPath}: ${rawMdx}`)

  if (h1Count !== 1) {
    throw new Error(`Agent Markdown expected exactly one H1 in ${canonicalPath}, received ${h1Count}`)
  }
}

async function renderPage(lang: Locale, collection: MdxCollection, page: AgentDocsPage): Promise<IAgentDocsArtifact> {
  const processed = restoreMarkdownDelimiters(await page.data.getText('processed'))
  const bodyMarkdown = rewriteInternalLinks(
    rewriteImageSources(demoteBodyHeadings(processed), collection, page),
    lang,
    collection,
    page,
  )
  return renderMarkdownPage(lang, collection, {
    url: page.url,
    path: page.path,
    contentLanguage: getContentLocale(page.path),
    title: page.data.title,
    description: oneLine(page.data.description),
    markdown: bodyMarkdown,
  })
}

interface IMarkdownPage {
  url: string
  path: string
  contentLanguage: Locale
  title: string
  description?: string
  markdown: string
  diagnostic?: ErrorDiagnostic
}

function renderMarkdownPage(lang: Locale, collection: AgentDocsCollection, page: IMarkdownPage): IAgentDocsArtifact {
  const { contentLanguage, description, markdown: bodyMarkdown } = page
  const linkLocale = collection === 'errors' ? contentLanguage : lang
  const humanPath = withLocale(linkLocale, page.url)
  const canonicalPath = getAgentMarkdownPath(linkLocale, page.url)
  const describedByPath = getCollectionIndexPath(linkLocale, collection)
  const fallback =
    contentLanguage === lang
      ? undefined
      : `> Language fallback: requested \`${lang}\`; content is \`${contentLanguage}\`.`
  const sourceUrl = getAgentDocsSourceUrl(collection, page.path)
  const body = [
    `# ${page.title}`,
    description ? `> ${description}` : undefined,
    fallback,
    `- Human documentation: [${DOCS_ORIGIN}${humanPath}](${DOCS_ORIGIN}${humanPath})`,
    `- Agent Markdown: [${DOCS_ORIGIN}${canonicalPath}](${DOCS_ORIGIN}${canonicalPath})`,
    `- Requested language: \`${lang}\``,
    `- Content language: \`${contentLanguage}\``,
    `- Documentation version: \`${packageJson.version}\``,
    `- Source: [${page.path}](${sourceUrl})`,
    (collection === 'guides' || collection === 'reference') &&
    /(?:createUniver|new Univer|registerPlugin|loadLocales)\(/.test(bodyMarkdown)
      ? `> ${browserSetupGuidance[lang]}`
      : undefined,
    '---',
    bodyMarkdown,
  ]
    .filter((value) => value !== undefined && value !== '')
    .join('\n\n')
    .concat('\n')

  validatePageBody(body, canonicalPath)
  return {
    body,
    canonicalPath,
    contentLanguage,
    contentType: 'text/markdown; charset=utf-8',
    describedByPath,
    digest: getDigest(body),
    humanPath,
    sourceUrl,
    diagnostic: page.diagnostic,
  }
}

function resolveErrorPage(lang: Locale, slug: string[]): IMarkdownPage | undefined {
  const contentLanguage = errorLocale(lang)
  if (!slug.length) {
    return {
      url: '/errors',
      path: 'catalog.ts',
      contentLanguage,
      title: getErrorLabels(lang).title,
      markdown: errorIndexMarkdown(lang, DOCS_ORIGIN),
    }
  }
  const code = slug[0].toUpperCase()
  if (slug.length !== 1 || !knownCode(code)) return undefined
  return { url: `/errors/${code}`, path: 'guides.ts', contentLanguage, ...errorDetailMarkdown(lang, code) }
}

async function renderRootIndex(lang: Locale): Promise<IAgentDocsArtifact> {
  const canonicalPath = getRootIndexPath(lang)
  const productPages = guidesMeta.pages
    .map((slug) => getPage('guides', slug === 'index' ? [] : [slug], lang))
    .filter((page): page is AgentDocsPage => page !== undefined)
  const body = [
    '# Univer Office SDK Documentation',
    '',
    '> Agent-readable documentation for Univer Office SDK, which includes Web SDK, Server SDK, and AI SDK.',
    '',
    `- Language: \`${lang}\``,
    `- Documentation version: \`${packageJson.version}\``,
    `- [Full documentation bundle](${DOCS_ORIGIN}${getRootFullPath(lang)}): Development guidance followed by the complete Web SDK, Server SDK, AI SDK, and API reference content.`,
    `- [SDK MCP setup](${DOCS_ORIGIN}${withLocale(lang, '/overview/mcp.md')}): Connect to ${DOCS_ORIGIN}/mcp/docs to search documentation, read API references, inspect features, and generate browser initialization files.`,
    '',
    renderTaskGuidance(lang),
    '## Documentation scope',
    '',
    `- [Office SDK overview](${DOCS_ORIGIN}${withLocale(lang, '/overview.md')}): SDK responsibilities, composition, and getting started.`,
    `- [Web SDK](${DOCS_ORIGIN}${withLocale(lang, '/guides/sheets.md')}): Embedded editors, headless runtimes, presets, plugins, Facade APIs, and frontend features.`,
    `- [Server SDK](${DOCS_ORIGIN}${withLocale(lang, '/server.md')}): Self-hosted Collaboration SDK, storage, authorization, and Office import/export packages.`,
    `- [AI SDK](${DOCS_ORIGIN}${withLocale(lang, '/ai.md')}): Agent content operations, visual inspection, CLI composition, and reviewable Worktrees.`,
    '',
    '## Product guides',
    '',
    ...(await Promise.all(productPages.map((page) => renderIndexPageEntry(lang, page)))),
    '',
    '## Documentation indexes',
    '',
    `- [Overview](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'overview')}): Choose a task, compare capabilities and find an example.`,
    `- [Engineering articles](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'blog')}): Worked examples and implementation walkthroughs.`,
    `- [Server SDK](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'server')}): Collaboration and import/export.`,
    `- [AI SDK](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'ai')}): Agent operations and Worktree.`,
    `- [Guides](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'guides')}): Product setup, concepts, features, UI, recipes, and server integration.`,
    `- [SDK error codes](${DOCS_ORIGIN}${getCollectionIndexPath(errorLocale(lang), 'errors')}) lists each code by package and links to its behavior and fix.`,
    `- [API reference](${DOCS_ORIGIN}${getCollectionIndexPath(lang, 'reference')}): Packages, presets, plugins, classes, methods, types, and Facade APIs.`,
    '',
  ].join('\n')

  return {
    body,
    canonicalPath,
    contentLanguage: lang,
    contentType: 'text/plain; charset=utf-8',
    describedByPath: canonicalPath,
    digest: getDigest(body),
  }
}

async function renderRootFull(lang: Locale): Promise<IAgentDocsArtifact> {
  const canonicalPath = getRootFullPath(lang)
  const pages = mdxCollections.flatMap((collection) =>
    getPages(collection, lang)
      .toSorted((a, b) => a.url.localeCompare(b.url))
      .map((page) => ({ collection, page })),
  )
  const documents = await Promise.all(pages.map(({ collection, page }) => renderPage(lang, collection, page)))
  for (const code of codes) {
    const page = resolveErrorPage(lang, [code])
    if (!page) throw new Error(`Missing diagnostic guide for ${code}`)
    documents.push(renderMarkdownPage(lang, 'errors', page))
  }
  const body = [
    '# Univer Office SDK Documentation — Full',
    '',
    '> Complete agent-readable guidance and documentation for Univer Office SDK, which includes Web SDK, Server SDK, and AI SDK.',
    '',
    `- Language: \`${lang}\``,
    `- Documentation version: \`${packageJson.version}\``,
    `- Documents: \`${documents.length}\``,
    `- Concise index: [${DOCS_ORIGIN}${getRootIndexPath(lang)}](${DOCS_ORIGIN}${getRootIndexPath(lang)})`,
    '',
    renderTaskGuidance(lang),
    '## SDK documentation',
    '',
    `- [Web SDK](${DOCS_ORIGIN}${withLocale(lang, '/guides/sheets.md')}): Embedded editors, headless runtimes, presets, plugins, Facade APIs, and frontend features.`,
    `- [Server SDK](${DOCS_ORIGIN}${withLocale(lang, '/server.md')}): Self-hosted Collaboration SDK, storage, authorization, and Office import/export packages.`,
    `- [AI SDK](${DOCS_ORIGIN}${withLocale(lang, '/ai.md')}): Agent content operations, visual inspection, CLI composition, and reviewable Worktrees.`,
    '',
    '## Reading this bundle',
    '',
    '- Documents are grouped by collection in this order: Overview, Web SDK, Server SDK, AI SDK, API reference, engineering articles and SDK error codes. Within each collection, documents are sorted by canonical URL.',
    '- Each document starts with its own H1 and metadata, including human documentation, Agent Markdown, requested language, content language, version, and source links.',
    '- A language fallback notice means the requested locale does not yet have a dedicated source page; rely on the declared content language for interpretation.',
    '- Use the concise index for targeted retrieval. This full bundle is intended for bulk indexing, offline use, or models with sufficiently large context windows.',
    '',
    '## Documentation corpus',
    '',
    ...documents.flatMap((document) => ['---', '', document.body.trim(), '']),
  ]
    .join('\n')
    .concat('\n')

  return {
    body,
    canonicalPath,
    contentLanguage: lang,
    contentType: 'text/markdown; charset=utf-8',
    describedByPath: getRootIndexPath(lang),
    digest: getDigest(body),
  }
}

async function renderCollectionIndex(lang: Locale, collection: MdxCollection): Promise<IAgentDocsArtifact> {
  const canonicalPath = getCollectionIndexPath(lang, collection)
  const source = { overview, guides, server, ai, reference, blog }[collection]
  const orderedUrls = flattenTree(source.getPageTree(lang).children).map((item) => item.url)
  const order = new Map([...new Set(orderedUrls)].map((url, index) => [url, index]))
  const pages = getPages(collection, lang).toSorted((a, b) => {
    const difference = (order.get(a.url) ?? order.size) - (order.get(b.url) ?? order.size)
    return difference || a.url.localeCompare(b.url)
  })
  const body = [
    `# Univer ${collection}`,
    '',
    `> Agent-readable index for the ${collection} collection.`,
    '',
    `- Language: \`${lang}\``,
    `- Documentation version: \`${packageJson.version}\``,
    `- Parent index: [${DOCS_ORIGIN}${getRootIndexPath(lang)}](${DOCS_ORIGIN}${getRootIndexPath(lang)})`,
    '',
    ...(collection === 'guides' || collection === 'reference' ? [browserSetupGuidance[lang], ''] : []),
    '## Pages',
    '',
    ...(await Promise.all(pages.map((page) => renderIndexPageEntry(lang, page)))),
    '',
  ].join('\n')

  return {
    body,
    canonicalPath,
    contentLanguage: lang,
    contentType: 'text/plain; charset=utf-8',
    describedByPath: getRootIndexPath(lang),
    digest: getDigest(body),
  }
}

async function publish({ asset, lang: langInput }: IAgentDocsRequest): Promise<IAgentDocsArtifact | undefined> {
  if (!isAppLocale(langInput)) return undefined
  const lang = langInput
  const target = parseTarget(asset)
  if (!target) return undefined

  if (target.kind === 'full') return renderRootFull(lang)

  if (target.collection === 'errors') {
    if (target.kind === 'page') {
      const page = resolveErrorPage(lang, target.slug)
      return page && renderMarkdownPage(lang, 'errors', page)
    }
    const contentLanguage = errorLocale(lang)
    const body = [`# ${getErrorLabels(lang).title}`, '', errorIndexMarkdown(lang, DOCS_ORIGIN), ''].join('\n')
    return {
      body,
      canonicalPath: getCollectionIndexPath(contentLanguage, 'errors'),
      contentLanguage,
      contentType: 'text/plain; charset=utf-8',
      describedByPath: getRootIndexPath(contentLanguage),
      digest: getDigest(body),
    }
  }

  if (target.kind === 'index') {
    return target.collection ? renderCollectionIndex(lang, target.collection) : renderRootIndex(lang)
  }

  const page = getPage(target.collection, target.slug, lang)
  if (!page) return undefined
  return renderPage(lang, target.collection, page)
}

export const agentDocsPublication: IAgentDocsPublication = {
  publish,
}
