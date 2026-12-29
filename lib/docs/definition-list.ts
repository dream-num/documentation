// The search index and Markdown exporter read the source before Amamo renders definition lists.
export function readDefinitionList(source: string): string[] | undefined {
  if (!source.includes('\n: ')) return

  const lines = source.split('\n')
  const entries: string[] = []
  for (let i = 0; i < lines.length; i += 2) {
    const term = lines[i]
    const definition = lines[i + 1]
    if (!term.trim() || !definition?.startsWith(': ')) return
    entries.push(`${term} — ${definition.slice(2)}`)
  }
  return entries
}
