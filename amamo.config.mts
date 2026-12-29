import { defineConfig, z } from '@amamo/mdx'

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
    // Keep Vitesse's token boundaries and let the docs panel supply the background.
    colorReplacements: {
      '#ffffff': 'transparent',
      '#121212': 'transparent',
      // Identifiers and punctuation
      '#393a34': '#27282d',
      '#dbd7caee': '#dedee3',
      '#b07d48': '#27282d',
      '#bd976a': '#dedee3',
      '#999999': '#50545e',
      '#666666': '#b0b3bd',
      // Comments
      '#a0ada0': '#606671',
      '#758575dd': '#9a9fa9',
      // Keywords and declarations
      '#1e754f': '#70459a',
      '#4d9375': '#c9a8ea',
      '#ab5959': '#70459a',
      '#cb7676': '#c9a8ea',
      // Strings and their quotes
      '#b56959': '#176455',
      '#c98a7d': '#91cfbb',
      '#b5695977': '#176455',
      '#c98a7d77': '#91cfbb',
      // Functions and properties
      '#59873a': '#3057a1',
      '#80a665': '#96baff',
      '#998418': '#395889',
      '#b8a965': '#a4bfef',
      '#99841877': '#395889',
      '#b8a96577': '#a4bfef',
      // Types, constants and numbers
      '#2e8f82': '#225b80',
      '#5da994': '#91c6e5',
      '#a65e2b': '#8c481c',
      '#c99076': '#e1b18d',
      '#2f798a': '#8c481c',
      '#4c9a91': '#e1b18d',
    },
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
