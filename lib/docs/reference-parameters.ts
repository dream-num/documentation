// The search index and Markdown exporter read the source before Amamo renders definition lists.
export function readReferenceParameters(source: string): string[] | undefined {
  if (!source.startsWith('`') || !source.includes('\n: ')) return

  const lines = source.split('\n')
  const parameters: string[] = []
  for (let i = 0; i < lines.length; i += 2) {
    const term = lines[i]
    const definition = lines[i + 1]
    if (!/^`[^`]+` `[^`]+`$/.test(term) || !definition?.startsWith(': ')) return
    parameters.push(`${term} — ${definition.slice(2)}`)
  }
  return parameters
}
