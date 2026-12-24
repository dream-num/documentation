'use client'

import { highlight } from 'fumadocs-core/highlight'
import { Suspense, use, useMemo } from 'react'
import { clsx } from '@/lib/clsx'

interface ICodePreviewProps {
  code: string
  language: 'javascript' | 'typescript' | 'json' | 'html' | 'markdown' | 'bash'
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
        'overflow-auto p-3 font-mono text-xs leading-5 [&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)',
        className,
      )}
    >
      <Suspense fallback={<code>{code}</code>}>
        <HighlightedCode result={highlighted} />
      </Suspense>
    </pre>
  )
}
