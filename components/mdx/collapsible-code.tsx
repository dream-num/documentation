'use client'

import type { ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { clsx } from '@/lib/clsx'

export function CollapsibleCode({
  children,
  collapsible,
  defaultExpanded,
}: {
  children: ReactNode
  collapsible: boolean
  defaultExpanded: boolean
}) {
  const t = useTranslations('common')
  const [expanded, setExpanded] = useState(defaultExpanded)
  const contentId = useId()

  if (!collapsible) return children

  return (
    <div className="relative">
      <div
        id={contentId}
        className={clsx(
          !expanded && 'max-h-80 overflow-hidden mask-[linear-gradient(to_bottom,black_65%,transparent)]',
        )}
      >
        {children}
      </div>
      <div
        className={clsx(
          'flex justify-center px-3 py-1',
          expanded ? 'border-t border-(--separator) bg-docs-panel-head' : 'absolute inset-x-0 bottom-0',
        )}
      >
        <Button
          className="h-6 gap-1 rounded px-2 text-xs font-normal text-muted-foreground hover:bg-accent/70 hover:text-foreground"
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ChevronUp aria-hidden="true" className="size-3" />
          ) : (
            <ChevronDown aria-hidden="true" className="size-3" />
          )}
          {t(expanded ? 'collapse-code' : 'expand-code')}
        </Button>
      </div>
    </div>
  )
}
