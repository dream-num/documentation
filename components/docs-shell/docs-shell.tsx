'use client'

import type { ReactNode } from 'react'
import { usePathname } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'

export type DocsAccent =
  | 'default'
  | 'sheets'
  | 'docs'
  | 'slides'
  | 'bases'
  | 'boards'
  | 'pdfs'
  | 'server'
  | 'ai'
  | 'reference'

export function getDocsAccent(pathname: string): DocsAccent {
  if (/^\/guides\/sheets(?:\/|$)/.test(pathname)) return 'sheets'
  if (/^\/guides\/docs(?:\/|$)/.test(pathname)) return 'docs'
  if (/^\/guides\/slides(?:\/|$)/.test(pathname)) return 'slides'
  if (/^\/guides\/bases(?:\/|$)/.test(pathname)) return 'bases'
  if (/^\/guides\/boards(?:\/|$)/.test(pathname)) return 'boards'
  if (/^\/guides\/pdfs(?:\/|$)/.test(pathname)) return 'pdfs'
  if (/^\/server(?:\/|$)/.test(pathname)) return 'server'
  if (/^\/ai(?:\/|$)/.test(pathname)) return 'ai'
  if (/^\/reference(?:\/|$)/.test(pathname)) return 'reference'
  return 'default'
}

export function DocsShell({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname()
  const accent = getDocsAccent(pathname)

  return (
    <div
      className={clsx(
        'min-h-dvh bg-background text-foreground lg:flex lg:h-dvh lg:min-h-0 lg:flex-col lg:overflow-hidden',
        className,
      )}
      data-docs-accent={accent}
      data-docs-shell
    >
      {children}
    </div>
  )
}
