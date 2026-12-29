'use client'

import { highlight } from 'fumadocs-core/highlight'
import { Suspense, use, useMemo } from 'react'
import { clsx } from '@/lib/clsx'
import colors from '@/lib/docs/code-colors.json' with { type: 'json' }

const codeColors: Record<string, string> = colors

interface ICodePreviewProps {
  code: string
  language: 'javascript' | 'typescript' | 'json' | 'html' | 'markdown' | 'bash' | 'css'
  label?: string
  className?: string
}

function HighlightedCode({ result }: { result: ReturnType<typeof highlight> }) {
  return use(result)
}

export function CodePreview({ code, language, label, className }: ICodePreviewProps) {
  const highlighted = useMemo(
    () =>
      highlight(code, {
        lang: language,
        themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
        defaultColor: false,
        // Fumadocs exposes the theme variables on each token before rendering.
        transformers: [
          {
            tokens(lines) {
              for (const line of lines) {
                for (const { htmlStyle } of line) {
                  if (!htmlStyle) continue
                  for (const key of ['--shiki-light', '--shiki-dark']) {
                    const color = htmlStyle[key]
                    if (color && codeColors[color]) htmlStyle[key] = codeColors[color]
                  }
                }
              }
            },
          },
        ],
        components: { pre: ({ children }) => children },
      }),
    [code, language],
  )

  return (
    <pre
      tabIndex={0}
      aria-label={label}
      data-language={language}
      className={clsx(
        'min-w-0 overflow-auto px-3 py-2.5 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)',
        className,
      )}
    >
      <Suspense fallback={<code>{code}</code>}>
        <HighlightedCode result={highlighted} />
      </Suspense>
    </pre>
  )
}
