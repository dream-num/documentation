'use client'

import { ChevronRightIcon, SearchIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId, useState } from 'react'
import { clsx } from '@/lib/clsx'

interface IReferenceMember {
  title: string
  url: string
}

function getSymbolKind(title: string) {
  if (title.startsWith('Event.')) {
    return {
      badge: 'E',
      className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    }
  }
  // Package enums use their named import without the Facade's Enum. prefix.
  if (title.startsWith('Enum.') || !title.includes('.')) {
    return {
      badge: 'T',
      className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    }
  }
  return {
    badge: 'M',
    className: 'bg-docs-accent-soft text-docs-accent',
  }
}

export function ReferenceMemberIndex({ items }: { items: IReferenceMember[] }) {
  const t = useTranslations('docs.reference')
  const id = useId()
  const [query, setQuery] = useState('')
  const term = query.trim().toLocaleLowerCase()
  const matches = items.filter((item) => item.title.toLocaleLowerCase().includes(term))

  const links = (
    <ul className="m-0! grid max-h-72 list-none! gap-1 overflow-y-auto overscroll-contain p-2! sm:grid-cols-2 lg:grid-cols-3">
      {matches.map((member) => {
        const symbol = getSymbolKind(member.title)
        return (
          <li className="m-0! min-w-0 p-0!" key={member.url}>
            <a
              className="flex items-center gap-2 rounded px-2 py-1.5 font-mono text-xs text-foreground/85 no-underline! transition-colors hover:bg-accent hover:text-foreground focus-visible:bg-accent focus-visible:outline-2"
              href={member.url}
              title={member.title}
            >
              <span
                aria-hidden="true"
                className={clsx(
                  'inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] text-[10px] font-bold',
                  symbol.className,
                )}
              >
                {symbol.badge}
              </span>
              <span className="truncate">{member.title}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <nav
      aria-label={t('label')}
      className="not-prose my-5 overflow-hidden rounded-md border border-(--separator) bg-card"
    >
      <label
        className="flex h-10 items-center gap-2 bg-docs-panel-head px-3 transition-colors focus-within:bg-card focus-within:ring-1 focus-within:ring-ring/60 focus-within:ring-inset"
        htmlFor={id}
      >
        <SearchIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="sr-only">{t('filter')}</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
          id={id}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('filter')}
          type="search"
          value={query}
        />
        <span className="shrink-0 rounded border border-(--separator) bg-card px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {term ? matches.length : items.length}
        </span>
      </label>
      {term ? (
        <div className="border-t border-(--separator)">
          <p aria-live="polite" role="status" className="m-0 px-3 pt-2.5 text-xs text-muted-foreground">
            {matches.length ? t('matches', { count: matches.length }) : t('empty')}
          </p>
          {links}
        </div>
      ) : (
        <details className="group border-t border-(--separator)">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
            <ChevronRightIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 transition-transform group-open:rotate-90"
            />
            <span>{t('browse', { count: items.length })}</span>
          </summary>
          <div className="border-t border-(--separator)">{links}</div>
        </details>
      )}
    </nav>
  )
}
