interface IOpenContainer {
  start: number
  heading: number
  indent: string
  fence: string
  type: string
  title: string
}

// Match only closed containers outside code. Inner blocks finish first.
function* readContainers(lines: string[]) {
  const stack: IOpenContainer[] = []
  let codeFence: string | undefined
  let heading = -1

  for (const [index, line] of lines.entries()) {
    const marker = line.trimStart()
    if (codeFence) {
      if (marker.startsWith(codeFence) && /^(`+|~+)\s*$/.test(marker)) codeFence = undefined
    } else if (marker.startsWith(':::')) {
      const open = /^([ \t]*)(:{3,})[ \t]*(note|info|warning|error|details)(?:[ \t]+(.*))?\s*$/.exec(line)
      const current = stack.at(-1)
      if (open) {
        const [, indent, fence, type, title] = open
        stack.push({ start: index, heading, indent, fence, type, title: title?.trim() ?? '' })
      } else if (current && marker.startsWith(current.fence) && /^:+\s*$/.test(marker)) {
        stack.pop()
        yield { ...current, end: index }
      }
    } else {
      if (/^#{1,6}\s+/.test(marker)) heading++
      codeFence = /^(`{3,}|~{3,})/.exec(marker)?.[0]
    }
  }
}

// The compiler indexes container bodies but skips their titles. Link to the enclosing section.
export function readContainerTitles(source: string, headings: readonly { id: string }[]) {
  if (!source.includes(':::')) return []
  const titles = []
  for (const { title, heading } of readContainers(source.split('\n'))) {
    if (title) titles.push({ content: title, heading: headings[heading]?.id })
  }
  return titles
}

export function projectMarkdownContainers(source: string, mode: 'omit' | 'quote') {
  if (!source.includes(':::')) return source
  const lines = source.split('\n')
  const output: (string | undefined)[] = [...lines]
  for (const { start, end, indent, title, type } of readContainers(lines)) {
    const body = output.slice(start + 1, end).filter((line) => line !== undefined)
    output.fill(undefined, start, end + 1)
    if (mode === 'omit') continue

    const content = body
      .map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line))
      .join('\n')
      .trim()
    if (type === 'details') {
      const expanded = title ? `#### ${title}\n\n${content}` : content
      output[start] = indent ? expanded.replace(/^/gm, indent) : expanded
    } else {
      const label = [type.toUpperCase(), title].filter(Boolean).join(': ')
      output[start] = [`[!${label}]`, ...content.split('\n')].map((line) => `${indent}> ${line}`).join('\n')
    }
  }
  return output.filter((line) => line !== undefined).join('\n')
}
