'use client'

import { CheckIcon, CopyIcon, DownloadIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

interface IFileActionsProps {
  content: string
  name: string
  downloadLabel?: string
  downloadContent?: string
  showCopy?: boolean
}

export function FileActions({
  content,
  name,
  downloadLabel,
  downloadContent = content,
  showCopy = true,
}: IFileActionsProps) {
  const t = useTranslations('tools')
  const [status, setStatus] = useState<'copied' | 'copy-error' | null>(null)

  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(null), status === 'copied' ? 1800 : 5000)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(content)
      setStatus('copied')
    } catch {
      setStatus('copy-error')
    }
  }

  function download() {
    const url = URL.createObjectURL(
      new Blob([downloadContent], {
        type: name.endsWith('.json') ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8',
      }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="flex max-w-full flex-wrap items-center gap-1">
      {showCopy && (
        <Button size="sm" variant="ghost" onClick={copy}>
          {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
          <span aria-live="polite">{t(status === 'copied' ? 'copied' : 'copy')}</span>
        </Button>
      )}
      <Button
        size="sm"
        className="h-auto min-h-8 max-w-full whitespace-normal"
        variant={showCopy ? 'outline' : 'default'}
        onClick={download}
      >
        <DownloadIcon />
        {downloadLabel ?? name}
      </Button>
      {status === 'copy-error' && (
        <span role="alert" className="text-xs text-destructive">
          {t('copy-error')}
        </span>
      )}
    </div>
  )
}
