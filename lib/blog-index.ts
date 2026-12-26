import { loader } from 'fumadocs-core/source'
import documents from '@/.amamo-mdx/blog-index.json'
import { fumadocsI18n } from '@/i18n/fumadocs'
import type { IBlogFrontmatter } from './source'
import { createAmamoMetadataSource } from './amamo-metadata'

// Importing the full MDX collection also bundles interactive guide examples on listing pages.
const blogIndex = loader({
  baseUrl: '/blog',
  source: await createAmamoMetadataSource<IBlogFrontmatter>('blog', 'content/blog', documents),
  i18n: fumadocsI18n,
})

export function getBlogSummaries(lang: string) {
  return blogIndex
    .getPages(lang)
    .filter((page) => !page.data.deprecated)
    .toSorted((a, b) => b.data.date.localeCompare(a.data.date))
}
