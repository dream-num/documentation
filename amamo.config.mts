import { defineConfig, z } from '@amamo/mdx'
import codeColors from './lib/docs/code-colors.json' with { type: 'json' }

const locales = {
  default: 'en-US',
  names: ['en-US', 'zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'fr-FR', 'ru-RU', 'es-ES'],
}
const documentSchema = z.object({
  title: z.string(),
  source: z.string().optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
})

export default defineConfig({
  root: import.meta.dirname,
  manifests: {
    blogIndex: {
      collections: ['blog'],
      output: '.amamo-mdx/blog-index.json',
      fields: { key: 'key', frontmatter: 'frontmatter' },
      sort: [{ field: 'key', direction: 'asc' }],
    },
    guidesNavigation: {
      collections: ['overview', 'guides', 'server', 'ai'],
      output: '.amamo-mdx/guides-navigation.json',
      fields: { collection: 'collection', key: 'key', frontmatter: 'frontmatter' },
      sort: [{ field: 'key', direction: 'asc' }],
    },
  },
  collections: {
    overview: { directory: 'content/docs', locales, schema: documentSchema },
    guides: {
      directory: 'content/guides',
      locales,
      schema: documentSchema,
    },
    server: { directory: 'content/server', locales, schema: documentSchema },
    ai: { directory: 'content/ai', locales, schema: documentSchema },
    reference: {
      directory: 'content/reference',
      locales,
      schema: documentSchema,
    },
    blog: {
      directory: 'content/blog',
      locales,
      schema: documentSchema.extend({
        author: z.string(),
        date: z.iso.date(),
        deprecated: z.boolean().optional(),
      }),
    },
  },
  highlight: {
    provider: 'shiki',
    themes: {
      light: 'vitesse-light',
      dark: 'vitesse-dark',
    },
    // Share the tool previews' palette and let the docs panel supply the background.
    colorReplacements: codeColors,
    unknownLanguage: 'plain',
  },
  mdx: {
    extensions: {
      abbreviations: true,
      containers: { names: ['note', 'info', 'warning', 'error', 'details'] },
      definitionLists: true,
      emphasisDots: true,
      figures: { caption: 'title' },
      headingIds: true,
      subscripts: true,
      superscripts: true,
      taskLists: true,
    },
    // Single dollars belong to spreadsheet references like $A$1.
    math: { singleDollar: false },
  },
})
