import { readFile } from 'node:fs/promises'
import type { IStructuredData } from '@amamo/mdx'
import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure'
import type { PageData, StaticSource } from 'fumadocs-core/source'
import type { MDXContent } from 'mdx/types'
import type { IGeneratedDocument } from '@/.amamo-mdx/collections.mjs'
import type { IAmamoMetaData, IFileInfo } from './amamo-metadata'
import { renderAgentMarkdown } from './agent-docs/mdx-projection'
import { createAmamoMetadataSource } from './amamo-metadata'
import { readDefinitionList } from './docs/definition-list'
import { readContainerTitles } from './docs/markdown-containers'

type AmamoModule<TFrontmatter> = Awaited<ReturnType<IGeneratedDocument['load']>> & {
  default: MDXContent
  frontmatter: Readonly<TFrontmatter>
}

type AmamoPageData<TFrontmatter extends PageData> = TFrontmatter & {
  getText: (type: 'processed' | 'raw') => Promise<string>
  info: IFileInfo
  load: () => Promise<AmamoModule<TFrontmatter>>
  structuredData: () => Promise<StructuredData>
}

export interface IAmamoDocument<TFrontmatter extends PageData> extends IGeneratedDocument {
  readonly frontmatter: Readonly<TFrontmatter>
  readonly load: () => Promise<AmamoModule<TFrontmatter>>
}

function toFumadocsStructuredData(data: IStructuredData, source: string): StructuredData {
  return {
    contents: [...data.contents, ...readContainerTitles(source, data.headings)].flatMap(({ content, heading }) => {
      const entries = readDefinitionList(content)
      if (entries) return entries.map((entry) => ({ content: entry, heading }))
      return [
        {
          // Search uses the compiler's plain text, which retains inline MDX delimiters.
          content: content
            .replace(/《《([^《》\n]+)》》/g, '$1')
            .replace(/(?<!~)~([A-Za-z0-9]+)~(?!~)/g, (_, index: string) =>
              index.replace(/\d/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]),
            )
            .replace(/\^([A-Za-z0-9]+)\^/g, '^$1'),
          heading,
        },
      ]
    }),
    headings: data.headings,
  }
}

export async function createAmamoSource<TFrontmatter extends PageData>(
  collection: string,
  directory: string,
  documents: readonly IAmamoDocument<TFrontmatter>[],
): Promise<StaticSource<{ metaData: IAmamoMetaData; pageData: AmamoPageData<TFrontmatter> }>> {
  const metadata = await createAmamoMetadataSource(collection, directory, documents)
  const files = metadata.files.map((file, index) => {
    if (file.type !== 'page') return file
    // Metadata pages preserve the document order and precede folder metadata.
    const document = documents[index]
    const { fullPath } = file.data.info
    let contentModulePromise: Promise<AmamoModule<TFrontmatter>> | undefined
    let sourcePromise: Promise<string> | undefined
    let processedPromise: Promise<string> | undefined
    const load = () => (contentModulePromise ??= document.load())
    const readSource = () => (sourcePromise ??= readFile(fullPath, 'utf8'))

    return {
      type: file.type,
      path: file.path,
      absolutePath: file.absolutePath,
      data: {
        ...file.data,
        load,
        async structuredData() {
          const [page, source] = await Promise.all([load(), readSource()])
          return toFumadocsStructuredData(page.structuredData, source)
        },
        async getText(type: 'processed' | 'raw') {
          const source = await readSource()
          if (type === 'raw') return source

          processedPromise ??= renderAgentMarkdown(source, fullPath)
          return processedPromise
        },
      },
    }
  })
  return { files }
}
