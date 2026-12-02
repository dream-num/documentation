import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { clsx } from '@/lib/clsx'
import { DOC_UPDATE_VERSION, UPDATED_DOC_PAGES } from '@/lib/docs/page-updates'
import { stripLocalePrefix } from '@/lib/locale-path'
import type { INavTreeItem } from './nav-tree'

export function NavUpdateBadge({
  item,
  dot = false,
  className,
}: {
  item: INavTreeItem
  dot?: boolean
  className?: string
}) {
  const t = useTranslations('navigation')

  function hasUpdates(candidate: INavTreeItem = item): boolean {
    if (candidate.external) return false
    return (
      Boolean(candidate.url && UPDATED_DOC_PAGES.has(stripLocalePrefix(candidate.url))) ||
      candidate.children.some(hasUpdates)
    )
  }

  if (!hasUpdates()) return null

  const description = t('updated-in-version', { version: DOC_UPDATE_VERSION })
  const visibility = item.children.length > 0 && '[details[open]>summary_&]:hidden'

  if (dot) {
    return (
      <span
        title={description}
        className={clsx('size-1.5 shrink-0 rounded-full bg-docs-accent ring-2 ring-sidebar', visibility, className)}
      >
        <span className="sr-only">{description}</span>
      </span>
    )
  }

  return (
    <Badge
      variant="outline"
      title={description}
      className={clsx(
        'rounded border-docs-accent-border bg-docs-accent-soft px-1.5 py-0 font-mono text-[10px] leading-[17px] text-docs-accent',
        visibility,
        className,
      )}
    >
      <span aria-hidden="true">{t('updated')}</span>
      <span className="sr-only">{description}</span>
    </Badge>
  )
}
