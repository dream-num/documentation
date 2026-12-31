import { withLocale } from '@/lib/locale-path'

export const mdxCollections = ['overview', 'guides', 'server', 'ai', 'reference', 'blog'] as const

export type MdxCollection = (typeof mdxCollections)[number]
export const agentDocsCollections = [...mdxCollections, 'errors'] as const
export type AgentDocsCollection = (typeof agentDocsCollections)[number]

const SOURCE_REPOSITORY = 'dream-num/documentation'
const SOURCE_REF = (process.env.NEXT_PUBLIC_DOCS_SOURCE_REF ?? 'dev')
  .split('/')
  .map((segment) => encodeURIComponent(segment))
  .join('/')

export function getAgentMarkdownPath(lang: string, pageUrl: string) {
  return `${withLocale(lang, pageUrl)}.md`
}

export function getAgentDocsSourceUrl(collection: AgentDocsCollection, pagePath: string) {
  if (collection === 'errors')
    return `https://github.com/${SOURCE_REPOSITORY}/blob/${SOURCE_REF}/lib/errors/${pagePath}`
  return `https://github.com/${SOURCE_REPOSITORY}/blob/${SOURCE_REF}/content/${collection === 'overview' ? 'docs' : collection}/${pagePath}`
}

export function getAgentDocsRawSourceUrl(collection: MdxCollection, pagePath: string) {
  return `https://raw.githubusercontent.com/${SOURCE_REPOSITORY}/${SOURCE_REF}/content/${collection === 'overview' ? 'docs' : collection}/${pagePath}`
}
