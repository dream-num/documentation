import type { Ref } from 'react'
import { ChevronRightIcon, ExternalLinkIcon, FolderIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import type { INavTreeItem } from './nav-tree'
import { NavTreeSections } from './nav-tree-sections'
import { NavUpdateBadge } from './nav-update-badge'

function NavContent({ item, showIcon = false }: { item: INavTreeItem; showIcon?: boolean }) {
  return (
    <>
      {showIcon ? (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground *:size-4! *:min-w-4! *:rounded-none! *:border-0! *:bg-transparent! *:bg-none! *:p-0! *:shadow-none! [&_svg]:size-4!"
        >
          {item.icon ?? <FolderIcon className="size-4" />}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 wrap-break-word whitespace-normal">{item.name}</span>
      <NavUpdateBadge item={item} />
      {item.external ? <ExternalLinkIcon className="size-3.5 shrink-0" /> : null}
    </>
  )
}

function NavTreeNode({
  item,
  pathname,
  level,
  showIcon = false,
  activeItemRef,
}: {
  item: INavTreeItem
  pathname: string
  level: number
  showIcon?: boolean
  activeItemRef: Ref<HTMLAnchorElement>
}) {
  function isActive(candidate: INavTreeItem): boolean {
    return candidate.url === pathname || candidate.children.some(isActive)
  }

  const t = useTranslations('navigation')

  if (item.type === 'separator') {
    return (
      <li
        data-nav-section-heading
        className="sticky top-(--nav-section-top,0rem) z-10 flex items-center gap-2 bg-(--nav-section-background,var(--sidebar)) px-2 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-muted-foreground/85 uppercase after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-2 after:bg-linear-to-b after:from-(--nav-section-background,var(--sidebar)) after:to-transparent"
      >
        <NavContent item={item} showIcon={Boolean(item.icon)} />
      </li>
    )
  }

  const active = isActive(item)
  const current = item.url === pathname
  const hasChildren = item.children.length > 0
  const controlsId = hasChildren ? `nav-tree-${item.id.replace(/[^\w-]/g, '-')}` : undefined
  const rowClassName = clsx(
    'flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13.5px] leading-5 transition-colors focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:outline-none focus-visible:ring-inset',
    hasChildren
      ? 'text-[13px] font-semibold text-foreground hover:bg-accent/70'
      : current
        ? 'bg-docs-accent-soft font-medium text-docs-accent'
        : active
          ? 'font-medium text-foreground hover:bg-accent/70'
          : 'font-normal text-muted-foreground hover:bg-accent/70 hover:text-foreground',
  )
  const style = { paddingInlineStart: `${0.5 + level * 0.25}rem` }

  if (hasChildren) {
    return (
      <li>
        <details className="group" open={active || (item.defaultOpen ?? level === 0)}>
          <summary
            aria-controls={controlsId}
            className={clsx(rowClassName, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}
            style={style}
          >
            <NavContent item={item} showIcon={level === 0} />
            <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/70 transition-transform [[open]>summary_&]:rotate-90" />
          </summary>
          <ul
            className="mt-0.5 space-y-0.5 border-l border-(--separator) pl-1.5"
            style={{ marginInlineStart: `${0.5 + level * 0.25 + (level === 0 ? 0.5 : 0)}rem` }}
            id={controlsId}
          >
            {item.children.map((child, index) => (
              <NavTreeNode
                item={
                  index === 0 && !child.children.length && child.name.trim() === item.name.trim()
                    ? { ...child, name: t('overview') }
                    : child
                }
                key={child.id}
                level={level + 1}
                pathname={pathname}
                activeItemRef={activeItemRef}
              />
            ))}
          </ul>
        </details>
      </li>
    )
  }

  if (item.url) {
    return (
      <li>
        <Link
          ref={current ? activeItemRef : undefined}
          aria-current={current ? 'page' : undefined}
          className={rowClassName}
          href={item.url}
          prefetch={false}
          rel={item.external ? 'noreferrer' : undefined}
          style={style}
          target={item.external ? '_blank' : undefined}
        >
          <NavContent item={item} showIcon={showIcon} />
        </Link>
      </li>
    )
  }

  return (
    <li>
      <span className={rowClassName} style={style}>
        <NavContent item={item} showIcon={showIcon} />
      </span>
    </li>
  )
}

export function ReferenceNavTree({
  items,
  pathname,
  activeItemRef,
}: {
  items: INavTreeItem[]
  pathname: string
  activeItemRef: Ref<HTMLAnchorElement>
}) {
  return (
    <NavTreeSections items={items}>
      {(item, heading) => (
        <NavTreeNode
          item={item}
          key={item.id}
          level={heading?.icon && item.type !== 'separator' && !item.children.length ? 1 : 0}
          pathname={pathname}
          activeItemRef={activeItemRef}
          showIcon={!heading && Boolean(item.icon)}
        />
      )}
    </NavTreeSections>
  )
}
