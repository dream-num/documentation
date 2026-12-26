import type { ReactNode, Ref } from 'react'
import { ArrowUpRightIcon, ChevronRightIcon, FolderIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Fragment, useId } from 'react'
import { Link } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { NavIconFrame } from './nav-icon-frame'
import { NavTreeSections } from './nav-tree-sections'
import { NavUpdateBadge } from './nav-update-badge'

export interface INavTreeItem {
  id: string
  type: 'page' | 'folder' | 'link' | 'separator'
  name: string
  url?: string
  icon?: ReactNode
  external?: boolean
  defaultOpen?: boolean
  count?: number
  children: INavTreeItem[]
}

export function NavTree({
  items,
  pathname,
  activeItemRef,
  reference = false,
}: {
  items: INavTreeItem[]
  pathname: string
  activeItemRef: Ref<HTMLAnchorElement>
  reference?: boolean
}) {
  const t = useTranslations('navigation')
  const treeId = useId()

  function isActive(item: INavTreeItem): boolean {
    return item.url === pathname || item.children.some(isActive)
  }

  function renderNode(item: INavTreeItem, level: number, heading?: INavTreeItem): ReactNode {
    if (item.type === 'separator') {
      return (
        <li
          key={item.id}
          data-nav-section-heading
          className="sticky top-(--nav-section-top,0rem) z-10 -mx-1.5 flex items-center gap-2 bg-(--nav-section-background,var(--sidebar)) px-3.5 py-2 text-xs font-semibold text-foreground after:h-px after:min-w-3 after:flex-1 after:bg-(--edge)"
        >
          {item.icon && <NavIconFrame icon={item.icon} />}
          <span className="min-w-0 wrap-anywhere">{item.name}</span>
        </li>
      )
    }

    // Some page trees include a folder index both on the folder and as its first child.
    const first = item.children[0]
    const sharedIndex = item.url && first?.url === item.url && !first.children.length
    const mergeIndex = !reference && sharedIndex && first.name.trim() === item.name.trim()
    const children = mergeIndex ? item.children.slice(1) : item.children
    const hasChildren = children.length > 0
    const current = item.url === pathname && (!sharedIndex || mergeIndex)
    const active = isActive(item)
    const icon = reference && (level > 0 || (heading && !hasChildren)) ? null : item.icon
    const rowClassName = clsx(
      'relative flex min-h-9 w-full items-center gap-2.5 rounded-sm py-1.5 pr-2 text-left text-[13px]/5 transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none lg:min-h-8',
      level === 0 ? 'pl-2' : 'pl-4.5',
      current
        ? 'font-medium text-docs-accent before:absolute before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-current'
        : active
          ? 'font-semibold text-foreground'
          : 'text-muted-foreground hover:text-foreground',
      current && (level === 0 ? 'before:-left-1' : 'before:-left-px'),
    )
    const content = (
      <>
        {icon || (reference && hasChildren && level === 0) ? <NavIconFrame icon={icon ?? <FolderIcon />} /> : null}
        <span className="min-w-0 wrap-anywhere">
          {reference
            ? item.name.split(/(?<=[a-z0-9])(?=[A-Z])/).map((part, index, words) => (
                <Fragment key={words.slice(index).join('')}>
                  {index > 0 && <wbr />}
                  {part}
                </Fragment>
              ))
            : item.name}
        </span>
        <NavUpdateBadge item={item} />
        {item.count !== undefined && (
          <span className="ml-auto font-mono text-[11px] text-muted-foreground tabular-nums">{item.count}</span>
        )}
        {item.external && <ArrowUpRightIcon aria-hidden="true" className="size-3.5 shrink-0" />}
      </>
    )

    if (!hasChildren) {
      return (
        <li key={item.id}>
          {item.url ? (
            <Link
              ref={current ? activeItemRef : undefined}
              aria-current={current ? 'page' : undefined}
              className={rowClassName}
              href={item.url}
              prefetch={false}
              rel={item.external ? 'noreferrer' : undefined}
              target={item.external ? '_blank' : undefined}
            >
              {content}
            </Link>
          ) : (
            <span className={rowClassName}>{content}</span>
          )}
        </li>
      )
    }

    const controlsId = `${treeId}-${encodeURIComponent(item.id)}`
    return (
      <li key={item.id}>
        <details key={reference ? item.id : pathname} open={active || (item.defaultOpen ?? level === 0)}>
          <summary
            aria-controls={controlsId}
            className={clsx(rowClassName, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}
          >
            {!reference && item.url ? (
              <Link
                ref={current ? activeItemRef : undefined}
                aria-current={current ? 'page' : undefined}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                href={item.url}
                prefetch={false}
              >
                {content}
              </Link>
            ) : (
              content
            )}
            <ChevronRightIcon
              aria-hidden="true"
              className={clsx(
                'size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform [details[open]>summary>&]:rotate-90',
                item.count === undefined && 'ml-auto',
              )}
            />
          </summary>
          <ul
            className="relative ml-4 before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-(--edge)"
            id={controlsId}
          >
            {children.map((child, index) =>
              renderNode(
                reference && index === 0 && !child.children.length && child.name.trim() === item.name.trim()
                  ? { ...child, name: t('overview') }
                  : child,
                level + 1,
              ),
            )}
          </ul>
        </details>
      </li>
    )
  }

  return <NavTreeSections items={items}>{(item, heading) => renderNode(item, 0, heading)}</NavTreeSections>
}
