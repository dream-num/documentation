import type { ReactNode } from 'react'
import { isValidElement } from 'react'

// Shiki consumes the annotations but keeps both sides of a change in the rendered tree.
export function readCodeExample(children: ReactNode) {
  let lineCount = 0
  let defaultExpanded = false

  function read(node: ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (Array.isArray(node)) return node.map(read).join('')
    if (!isValidElement<{ children?: ReactNode; className?: string }>(node)) return ''
    const classes = node.props.className?.split(/\s+/)
    if (!classes?.includes('line')) return read(node.props.children)
    lineCount++
    defaultExpanded ||=
      classes.includes('line-focused') || classes.includes('line-error') || classes.includes('line-warning')
    return classes.includes('line-diff-remove') ? '' : `${read(node.props.children)}\n`
  }

  const code = read(children).replace(/\n$/, '')
  return { code, lineCount: lineCount || code.split(/\r?\n/).length, defaultExpanded }
}

// Markdown exports come from the source, before Shiki has interpreted the line comments.
export function cleanCodeAnnotations(source: string) {
  return source
    .split('\n')
    .flatMap((line) => {
      const match = /[ \t]*\/\/\s*\[!code (\+\+|--|focus|highlight|warning|error|word:[^\]]+)\]\s*$/.exec(line)
      if (!match) return [line]
      if (match[1] === '--' || match.index === 0) return []
      return [line.slice(0, match.index)]
    })
    .join('\n')
}
