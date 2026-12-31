import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure'
import { structure } from 'fumadocs-core/mdx-plugins/remark-structure'
import { createFromSource } from 'fumadocs-core/search/server'
import type { Locale } from '@/i18n/routing'
import type { AgentDocsCollection } from '@/lib/agent-docs/links'
import type { IScopedSearchResult, SearchResultSource } from '@/lib/guides/search'
import { searchErrorDocs } from '@/lib/agent-docs/errors'
import { projectMarkdownContainers } from '@/lib/docs/markdown-containers'
import { extractCodes } from '@/lib/errors/lookup'
import { indexReferenceMembers, normalizeScopedSearchResults, rankSearchResults } from '@/lib/guides/search'
import { ai, blog, guides, overview, reference, server } from '@/lib/source'

const sources = { overview, guides, server, ai, reference, blog }
const handlers = new Map<string, ReturnType<typeof createFromSource>>()
const referenceStructures = new Map<string, Promise<StructuredData>>()

function getSearchHandler(source: SearchResultSource, locale: Locale) {
  const key = `${source}:${locale}`
  const existing = handlers.get(key)
  if (existing) return existing

  const options = {
    async buildIndex(page: typeof guides.$inferPage) {
      let structuredData: StructuredData
      if (source === 'reference') {
        const path = page.data.info.fullPath
        let data = referenceStructures.get(path)
        if (!data) {
          data = page.data.getText('raw').then((markdown) => {
            const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '')
            return indexReferenceMembers(structure(projectMarkdownContainers(body, 'omit')))
          })
          referenceStructures.set(path, data)
          data.catch(() => referenceStructures.delete(path))
        }
        structuredData = await data
      } else {
        structuredData = await page.data.structuredData()
      }
      return {
        id: `${page.locale}:${page.url}`,
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        structuredData,
      }
    },
  }
  const handler =
    source === 'blog'
      ? createFromSource(
          { ...blog, getPages: () => blog.getPages(locale).filter((page) => !page.data.deprecated) },
          options,
        )
      : createFromSource({ ...sources[source], getPages: () => sources[source].getPages(locale) }, options)
  handlers.set(key, handler)
  return handler
}

type DocumentationMatch = IScopedSearchResult | ReturnType<typeof searchErrorDocs>[number]

export async function searchDocumentation(query: string, locale: Locale, requestedSources: AgentDocsCollection[]) {
  // Codes are unique. A missing code must not fall back to an unrelated fuzzy match.
  if (requestedSources.includes('errors') && extractCodes(query).length) {
    return searchErrorDocs(query, locale).slice(0, 30)
  }
  const groups = await Promise.all(
    requestedSources.map(async (source) => {
      if (source === 'errors') return searchErrorDocs(query, locale)
      const term = source === 'reference' ? (query.replace(/\(\)$/, '').split('.').at(-1) ?? query) : query
      const results = await getSearchHandler(source, locale).search(term, { locale, limit: 60 })
      return normalizeScopedSearchResults(results, source, query)
    }),
  )
  return rankSearchResults<DocumentationMatch>(groups, query)
}
