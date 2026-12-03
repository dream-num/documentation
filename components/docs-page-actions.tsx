'use client'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { CheckIcon, ChevronDownIcon, CopyIcon, FileTextIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

interface IDocsPageActionsProps {
  markdownUrl: string
  githubUrl: string
}

export function DocsPageActions({ markdownUrl, githubUrl }: IDocsPageActionsProps) {
  const t = useTranslations('docs')
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  async function handleCopyMarkdown() {
    if (status === 'copying') return
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus('copying')

    try {
      const response = await fetch(markdownUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const content = await response.text()
      await navigator.clipboard.writeText(content)
      setStatus('copied')
    } catch {
      setStatus('error')
    }

    timerRef.current = setTimeout(() => {
      setStatus('idle')
    }, 2000)
  }

  return (
    <div className="ml-auto inline-flex h-8 items-stretch overflow-hidden rounded-lg border border-(--separator) bg-card/80 shadow-2xs">
      <button
        type="button"
        onClick={handleCopyMarkdown}
        disabled={status === 'copying'}
        className="inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-foreground/85 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
      >
        {status === 'copied' ? (
          <CheckIcon aria-hidden="true" className="size-3.5 text-docs-accent" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
        )}
        <span>{status === 'copied' ? t('copied') : status === 'error' ? t('copy-page-failed') : t('copy-page')}</span>
      </button>
      <span aria-hidden="true" className="w-px bg-(--separator)" />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t('page-actions')}
          className="inline-flex w-7 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <ChevronDownIcon aria-hidden="true" className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-max min-w-44">
          {githubUrl && (
            <DropdownMenuItem
              render={(props) => (
                <a {...props} href={githubUrl} target="_blank" rel="noreferrer">
                  {props.children}
                </a>
              )}
            >
              <SiGithub aria-hidden="true" className="size-4" />
              {t('open-in-github')}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            render={(props) => (
              <a {...props} href={markdownUrl} target="_blank" rel="noreferrer">
                {props.children}
              </a>
            )}
          >
            <FileTextIcon aria-hidden="true" className="size-4" />
            {t('view-as-markdown')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
