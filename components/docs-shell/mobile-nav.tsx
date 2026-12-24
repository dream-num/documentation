'use client'

import type { ReactNode } from 'react'
import { PanelLeftIcon } from 'lucide-react'
import type { IDocsNavItem } from '@/lib/docs/navigation'
import { usePathname } from '@/i18n/navigation'
import { DocsSidebar } from './sidebar'

export function DocsMobileNav({
  headerExtra,
  items,
  navigationLabel,
  openLabel,
  title,
}: {
  headerExtra?: ReactNode
  items: IDocsNavItem[]
  navigationLabel: string
  openLabel: string
  title: string
}) {
  const pathname = usePathname()
  return (
    <details key={pathname} className="group lg:hidden">
      <summary
        aria-label={openLabel}
        className="inline-flex size-8 cursor-pointer list-none items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden"
      >
        <PanelLeftIcon className="size-4" />
      </summary>
      <div className="fixed top-12 left-0 z-50 flex h-[calc(100dvh-3rem)] w-[min(22rem,calc(100vw-2rem))] flex-col border-r bg-background shadow-lg">
        <div className="border-b p-4">
          <p className="text-lg font-semibold tracking-normal">{title}</p>
          {headerExtra ? <div className="mt-3">{headerExtra}</div> : null}
        </div>
        <div
          data-doc-sidebar-scroll
          className="min-h-0 flex-1 scroll-pt-11 scroll-pb-4 overflow-y-auto px-3 pb-4 [--nav-section-background:var(--background)]"
        >
          <DocsSidebar items={items} label={navigationLabel} className="pt-4" />
        </div>
      </div>
    </details>
  )
}
