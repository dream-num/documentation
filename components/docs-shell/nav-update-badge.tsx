import { useTranslations } from 'next-intl'
import { clsx } from '@/lib/clsx'
import { DOC_UPDATE_VERSION, UPDATED_DOC_PAGES } from '@/lib/docs/page-updates'
import { stripLocalePrefix } from '@/lib/locale-path'
import type { INavTreeItem } from './nav-tree'

export function NavUpdateBadge({ item }: { item: INavTreeItem }) {
  const t = useTranslations('navigation')

  function isUpdated(candidate: INavTreeItem = item) {
    return !candidate.external && candidate.url && UPDATED_DOC_PAGES.has(stripLocalePrefix(candidate.url))
  }

  function hasUpdates(candidate: INavTreeItem): boolean {
    return Boolean(isUpdated(candidate)) || candidate.children.some(hasUpdates)
  }

  const ownUpdate = isUpdated()
  if (!ownUpdate && !item.children.some(hasUpdates)) return null

  const description = t('updated-in-version', { version: DOC_UPDATE_VERSION })

  return (
    <span
      title={description}
      className={clsx(
        '-ml-1 size-1.25 shrink-0 rounded-full bg-docs-accent/65',
        !ownUpdate && '[details[open]>summary_&]:hidden',
      )}
    >
      <span className="sr-only">{description}</span>
    </span>
  )
}
