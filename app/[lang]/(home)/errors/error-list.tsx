'use client'

import { ArrowRightIcon, SearchIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { IErrorPage } from '@/lib/errors/search'
import { Input } from '@/components/ui/input'
import { Link } from '@/i18n/navigation'
import { filterErrorPages } from '@/lib/errors/search'

export function ErrorList({ pages, searchLabel }: { pages: IErrorPage[]; searchLabel: string }) {
  const t = useTranslations()
  const [query, setQuery] = useState('')
  const results = filterErrorPages(pages, query)

  return (
    <>
      <div className="relative mb-6">
        <SearchIcon aria-hidden className="absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          autoComplete="off"
          spellCheck={false}
          className="h-11 ps-10"
          placeholder={searchLabel}
          aria-label={searchLabel}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p role="status" className={results.length ? 'sr-only' : 'py-8 text-center text-muted-foreground'}>
        {results.length ? t('search.result-count', { count: results.length }) : t('common.search-no-result')}
      </p>
      <ul className="divide-y border-y">
        {results.map(({ code, title, description }) => (
          <li key={code}>
            <Link
              className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1.5 px-2 py-4 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring md:gap-x-8 md:px-4"
              href={`/errors/${code}`}
            >
              <span className="font-mono text-sm text-muted-foreground">U{code}</span>
              <span className="font-medium group-hover:underline">{title}</span>
              <ArrowRightIcon aria-hidden className="size-4 self-center text-muted-foreground" />
              <span className="col-span-full text-sm leading-relaxed text-muted-foreground md:col-span-1 md:col-start-2">
                {description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
