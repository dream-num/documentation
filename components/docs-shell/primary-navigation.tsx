import type { IGuideNavItem } from '@/lib/guides/navigation'
import { ActiveNavigationLink } from '@/components/site/active-navigation-link'
import { clsx } from '@/lib/clsx'
import { getGuideSdkItems } from '@/lib/guides/navigation'

export interface IPrimaryNavigationLabels {
  blog: string
  overview: string
  primary: string
  showcase: string
  tools: string
}

export function getPrimaryNavigationLinks(items: IGuideNavItem[], labels: IPrimaryNavigationLabels, mobile = false) {
  return [
    { text: labels.overview, url: '/overview', activeHref: '/overview' },
    ...getGuideSdkItems(items).map((item) => ({
      text: item.name,
      url: item.id === 'guides' ? '/guides/sheets' : `/${item.id}`,
      activeHref: `/${item.id}`,
    })),
    ...(mobile
      ? []
      : [
          { text: labels.tools, url: '/tools/theme-customizer' },
          { text: labels.blog, url: '/blog' },
          { text: labels.showcase, url: 'https://office.univer.ai' },
        ]),
  ]
}

export function PrimaryNavigation({
  items,
  labels,
  mobile = false,
}: {
  items: IGuideNavItem[]
  labels: IPrimaryNavigationLabels
  mobile?: boolean
}) {
  const links = getPrimaryNavigationLinks(items, labels, mobile)

  return (
    <nav
      aria-label={labels.primary}
      className={clsx(
        'items-center gap-0.5',
        mobile ? 'flex h-10 overflow-x-auto border-t border-(--separator) px-4 lg:hidden' : 'hidden h-12 lg:flex',
      )}
    >
      {links.map((link) => (
        <ActiveNavigationLink
          activeClassName="font-medium text-foreground after:pointer-events-none after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-docs-accent"
          className={clsx(
            'relative inline-flex shrink-0 items-center px-2.5 text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            mobile ? 'h-10' : 'h-12',
          )}
          href={link.url}
          activeHref={'activeHref' in link ? link.activeHref : link.url}
          key={link.url}
        >
          {link.text}
        </ActiveNavigationLink>
      ))}
    </nav>
  )
}
