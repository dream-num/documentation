/** Resolve a published Markdown heading and stop at the next section of equal or lesser depth. */
export function readMarkdownSection(markdown: string, anchor: string) {
  let id: string
  try {
    id = decodeURIComponent(anchor)
  } catch {
    return undefined
  }
  const lines = markdown.trimEnd().split('\n')
  const headings: { line: number; depth: number; title: string; id?: string }[] = []
  let fence = ''
  for (const [line, text] of lines.entries()) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(text)?.[1]
    if (marker) {
      if (!fence) fence = marker
      else if (marker.startsWith(fence)) fence = ''
      continue
    }
    if (fence) continue
    const match = /^(#{1,6}) (.+?)(?: \[#([^\]]+)\])?$/.exec(text)
    if (match) headings.push({ line, depth: match[1].length, title: match[2], id: match[3] })
  }

  const index = headings.findIndex((heading) => heading.id === id)
  if (index < 0) return undefined
  const section = headings[index]
  const after = headings.slice(index + 1).find((heading) => heading.depth <= section.depth)
  const parent = headings.slice(0, index).findLast((heading) => heading.depth < section.depth)
  const packageName = parent?.id?.endsWith('-members')
    ? parent.title.match(/^`(@univerjs(?:-pro)?\/[\w-]+)`$/)?.[1]
    : undefined
  const setup = headings.find((heading) => heading.id === 'setup')
  const setupEnd = setup && headings.find((heading) => heading.line > setup.line && heading.depth <= setup.depth)
  return {
    lines: lines
      .slice(section.line, after?.line ?? lines.length)
      .join('\n')
      .trimEnd()
      .split('\n'),
    ...(packageName && {
      package: packageName,
      facadeImport: `${packageName}/facade`,
      setup: setup
        ? lines
            .slice(setup.line + 1, setupEnd?.line)
            .join('\n')
            .trim()
        : undefined,
    }),
  }
}
