interface IOpenContainer {
  start: number
  indent: string
  fence: string
  label: string
}

// Reference search and the Markdown exporter read source text before Amamo renders its containers.
export function projectMarkdownContainers(source: string, mode: 'omit' | 'quote') {
  if (!source.includes(':::')) return source

  const output: string[] = []
  const containers: IOpenContainer[] = []
  let codeFence: string | undefined

  for (const line of source.split('\n')) {
    const marker = line.trimStart()
    if (codeFence) {
      if (marker.startsWith(codeFence) && /^(`+|~+)\s*$/.test(marker)) codeFence = undefined
    } else if (marker.startsWith(':::')) {
      const open = /^([ \t]*)(:{3,})[ \t]*(note|info|warning|error)(?:[ \t]+(.*))?\s*$/i.exec(line)
      const current = containers.at(-1)
      if (open) {
        const [, indent, fence, type, title] = open
        const label = [type.toUpperCase(), title?.trim()].filter(Boolean).join(': ')
        containers.push({ start: output.length, indent, fence, label })
      } else if (current && marker.startsWith(current.fence) && /^:+\s*$/.test(marker)) {
        containers.pop()
        // Keep the original opening line until a matching closing fence is found.
        const block = output.splice(current.start)
        if (mode === 'quote') {
          const { indent, label } = current
          output.push(`${indent}> [!${label}]`)
          const body = block
            .slice(1)
            .map((text) => (text.startsWith(indent) ? text.slice(indent.length) : text))
            .join('\n')
            .trim()
          for (const text of body.split('\n')) output.push(`${indent}> ${text}`)
        }
        continue
      }
    } else {
      codeFence = /^(`{3,}|~{3,})/.exec(marker)?.[0]
    }
    output.push(line)
  }

  return output.join('\n')
}
