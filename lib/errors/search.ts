import catalog from './catalog.json' with { type: 'json' }

export interface IErrorPage {
  code: number
  title: string
  description: string
}

const byCode = new Map(catalog.map((entry) => [entry.code, entry]))

const patterns = catalog.map(({ code, name, message }) => ({
  code,
  name,
  parts: message
    .split('\n')[0]
    .toLowerCase()
    .split(/\{\d+\}/),
}))

// Extract known diagnostics locally so pasted identifiers stay out of search requests.
export function getErrorCode(query: string) {
  const text = query.trim().toLowerCase()
  const code = /^u?(\d+)$/.exec(text)?.[1] ?? /(?:\[u|\/errors\/|univer error #)(\d+)\b/.exec(text)?.[1]
  if (code) return byCode.get(Number(code))?.code

  return patterns.find(({ parts, name }) => {
    if (name === 'PLUGIN_ALREADY_REGISTERED') {
      return text.includes('duplicated plugin name for') || text.includes('already registered by presets or other ways')
    }
    return parts.every((part) => text.includes(part))
  })?.code
}

export function filterErrorPages(pages: IErrorPage[], query: string) {
  const code = getErrorCode(query)
  if (code !== undefined) return pages.filter((page) => page.code === code)

  const term = query.trim().toLowerCase()
  if (!term) return pages
  return pages.filter((page) => {
    const entry = byCode.get(page.code)
    return [`U${page.code}`, page.title, page.description, entry?.name, entry?.message, '@univerjs/core'].some(
      (value) => value?.toLowerCase().includes(term),
    )
  })
}
