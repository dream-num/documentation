'use client'

import {
  AddImageIcon,
  BrushIcon,
  ChartIcon,
  CommentIcon,
  FilterIcon,
  FxIcon,
  MindMapIcon,
  TableIcon,
} from '@univerjs/icons'
import { CheckIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

const samples = { TableIcon, FilterIcon, FxIcon, ChartIcon, AddImageIcon, BrushIcon, MindMapIcon, CommentIcon }

export function IconSamples() {
  const t = useTranslations()
  const [result, setResult] = useState<{ name: string; copied: boolean } | null>(null)

  useEffect(() => {
    if (!result) return
    const timer = window.setTimeout(() => setResult(null), 1800)
    return () => window.clearTimeout(timer)
  }, [result])

  async function copyImport(name: string) {
    try {
      await navigator.clipboard.writeText(`import { ${name} } from '@univerjs/icons'`)
      setResult({ name, copied: true })
    } catch {
      setResult({ name, copied: false })
    }
  }

  return (
    <div className="w-88 max-w-full max-[800px]:w-full">
      <div className="grid grid-cols-8 gap-px overflow-hidden rounded-md border border-(--edge) bg-(--edge) max-[380px]:grid-cols-4">
        {Object.entries(samples).map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={`${t('common.copy-code')} · ${name}`}
            className="grid h-9 cursor-pointer place-items-center bg-(--paper) text-(--drawing) transition-colors hover:bg-(--wash) hover:text-(--ink) focus-visible:bg-(--wash) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--drawing) max-[800px]:h-10"
            onClick={() => copyImport(name)}
          >
            {result?.copied && result.name === name ? (
              <CheckIcon className="size-4 text-(--green-ink)" aria-hidden="true" />
            ) : (
              <Icon className="size-[1.1rem]" aria-hidden="true" />
            )}
          </button>
        ))}
      </div>
      <p
        role="status"
        className="mt-2 grid place-items-center text-center text-xs leading-5 text-pretty text-(--secondary-ink)"
      >
        <span aria-hidden={!!result} className="col-start-1 row-start-1 aria-hidden:invisible">
          {t('home.copyIconImport')}
        </span>
        {result && (
          <span className="col-start-1 row-start-1">
            {result.copied ? `${t('tools.copied')} · ${result.name}` : t('config-options.copy-failed')}
          </span>
        )}
      </p>
    </div>
  )
}
