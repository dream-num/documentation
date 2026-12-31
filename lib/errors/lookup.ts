import { catalog } from './catalog'

export type DiagnosticCode = keyof typeof catalog
export type ActionFilter = 'all' | (typeof catalog)[DiagnosticCode]['action']
export const codes = Object.keys(catalog) as DiagnosticCode[]

export function knownCode(code: string): code is DiagnosticCode {
  return Object.hasOwn(catalog, code)
}

// Keep line boundaries while parsing a paste. Single-line inputs remove them.
export function extractCodes(text: string) {
  return [...new Set(text.toUpperCase().match(/\bU\d{5}\b/g) ?? [])]
}

export function findCodes(query: string, title: (code: DiagnosticCode) => string) {
  const ids = extractCodes(query)
  if (ids.length) return ids

  const term = query.trim().toLowerCase()
  if (!term) return codes

  return codes.filter((code) => {
    const { owner, member, summary, action } = catalog[code]
    return [code, owner, member, summary, title(code), `UniverError.${action}.${member}`].some((field) =>
      field.toLowerCase().includes(term),
    )
  })
}

export function filterCodes(matches: string[], owner: string, action: ActionFilter) {
  const counts = { fail: 0, report: 0 }
  const packages = new Map<string, number>()
  const results: string[] = []

  // Each filter shows the choices remaining after applying the other filter.
  for (const code of matches) {
    if (!knownCode(code)) {
      if (!owner && action === 'all') results.push(code)
      continue
    }

    const entry = catalog[code]
    const matchesOwner = !owner || owner === entry.owner
    const matchesAction = action === 'all' || action === entry.action
    if (matchesOwner) counts[entry.action]++
    if (matchesAction) packages.set(entry.owner, (packages.get(entry.owner) ?? 0) + 1)
    if (matchesOwner && matchesAction) results.push(code)
  }

  return { results, counts, packages }
}
