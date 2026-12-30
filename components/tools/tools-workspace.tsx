'use client'

import type { ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { getErrorLabels } from '@/lib/errors/labels'
import { isPathActive } from '@/lib/locale-path'
import { toolHref, tools } from '@/lib/tools/navigation'

export function ToolsWorkspace({ children }: { children: ReactNode }) {
  const t = useTranslations('tools')
  const labels = getErrorLabels(useLocale())
  const pathname = usePathname()
  const current = tools.find(({ id }) => isPathActive(pathname, toolHref(id)))

  return (
    <main className="@container/tools tool-workspace site-width min-h-[calc(100dvh-3rem-1px)] bg-(--paper) text-[0.8125rem] text-(--ink) home-palette 2xl:border-x 2xl:border-(--edge)">
      {current && <h1 className="sr-only">{current.id === 'error-lookup' ? labels.label : t(current.id)}</h1>}
      <nav
        aria-label={t('section')}
        className="grid grid-cols-2 gap-px border-b border-(--edge) bg-(--edge) @min-[54rem]/tools:grid-cols-5"
      >
        {tools.map(({ id, icon: Icon }) => (
          <Link
            key={id}
            title={id === 'error-lookup' ? labels.placeholder : t(`${id}-description`)}
            href={toolHref(id)}
            aria-current={current?.id === id ? 'page' : undefined}
            className="relative flex min-h-10 items-center justify-center gap-2 bg-(--paper) px-3 py-1 text-center text-[0.815rem] leading-4 font-medium text-balance wrap-anywhere text-(--secondary-ink) transition-colors hover:bg-(--wash) hover:text-(--ink) focus-visible:z-2 focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:bg-(--wash) aria-[current]:text-(--ink) aria-[current]:after:absolute aria-[current]:after:inset-x-0 aria-[current]:after:bottom-0 aria-[current]:after:h-0.5 aria-[current]:after:bg-current max-sm:justify-start max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-left max-sm:text-xs"
          >
            <Icon className="size-[1.05rem] shrink-0 stroke-[1.65]" aria-hidden="true" />
            {id === 'error-lookup' ? labels.label : t(id)}
          </Link>
        ))}
      </nav>
      {children}
    </main>
  )
}
