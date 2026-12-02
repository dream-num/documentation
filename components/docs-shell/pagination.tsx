import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import type { IDocsNavItem } from '@/lib/docs/navigation'
import { Link } from '@/i18n/navigation'

export function DocsPagination({
  previous,
  next,
  labels,
}: {
  previous?: IDocsNavItem
  next?: IDocsNavItem
  labels: {
    next: string
    pagination: string
    previous: string
  }
}) {
  if (!previous && !next) return null

  return (
    <nav aria-label={labels.pagination} className="mt-5 grid gap-2.5 sm:grid-cols-2">
      {previous?.url ? (
        <Link
          href={previous.url}
          className="group flex flex-col justify-center rounded-md border border-(--separator) bg-card px-4 py-3 transition-colors hover:border-docs-accent-border hover:bg-docs-accent-soft/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeftIcon aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            {labels.previous}
          </span>
          <span className="text-sm font-medium text-foreground">{previous.name}</span>
        </Link>
      ) : (
        <span />
      )}
      {next?.url ? (
        <Link
          href={next.url}
          className="group flex flex-col items-end justify-center rounded-md border border-(--separator) bg-card px-4 py-3 text-right transition-colors hover:border-docs-accent-border hover:bg-docs-accent-soft/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {labels.next}
            <ArrowRightIcon aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="text-sm font-medium text-foreground">{next.name}</span>
        </Link>
      ) : null}
    </nav>
  )
}
