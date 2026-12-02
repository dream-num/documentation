'use client'

import { ArrowLeftIcon, CheckIcon, ChevronsUpDownIcon, LayersIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { NavIconFrame } from '@/components/docs-shell/nav-icon-frame'
import { SidebarVersionSwitcher } from '@/components/docs-shell/sidebar-version-switcher'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Link, usePathname } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import {
  getActiveGuideSdk,
  getGuideNavItemHref,
  getGuideSectionItems,
  getGuideSectionSwitchHref,
  isGuideNavItemActive,
} from '@/lib/guides/navigation'

function SectionIcon({ item }: { item?: IGuideNavItem }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded border border-docs-accent-border bg-docs-accent-soft text-docs-accent *:grid! *:size-4! *:min-w-4! *:place-items-center! *:border-0! *:bg-transparent! *:p-0! *:shadow-none! [&_svg]:size-4!">
      {item?.icon ? item.icon : <LayersIcon aria-hidden="true" />}
    </span>
  )
}

export function GuidesSidebarControls({
  items,
  labels,
}: {
  items: IGuideNavItem[]
  labels: {
    guides: string
    products: string
  }
}) {
  const pathname = usePathname()
  const t = useTranslations()
  const sentinelRef = useRef<HTMLDivElement>(null)
  const sectionButtonRef = useRef<HTMLButtonElement>(null)
  const compactRef = useRef(false)
  const [compact, setCompact] = useState(false)
  const currentSdk = getActiveGuideSdk(items, pathname)
  const sectionItems = getGuideSectionItems(items, pathname)
  const currentSection = sectionItems.find((item) => isGuideNavItemActive(item, pathname))
  const isWebSdk = currentSdk?.id === 'guides'
  const sdkHref = currentSdk ? getGuideNavItemHref(currentSdk) : undefined
  const hasSections = sectionItems.length > 0

  useEffect(() => {
    const sentinel = sentinelRef.current
    const button = sectionButtonRef.current
    const scrollContainer = sentinel?.closest('[data-guide-sidebar-scroll]')
    if (!sentinel || !button || !scrollContainer) return

    compactRef.current = button.parentElement?.dataset.compact === 'true'
    const controller = new AbortController()

    const syncCompact = () => {
      if (controller.signal.aborted || !scrollContainer.getClientRects().length) return
      const nextCompact = sentinel.getBoundingClientRect().top <= scrollContainer.getBoundingClientRect().top
      if (nextCompact === compactRef.current) return
      compactRef.current = nextCompact
      setCompact(nextCompact)
    }

    const observer = new ResizeObserver(syncCompact)
    observer.observe(scrollContainer)
    if (sentinel.parentElement) observer.observe(sentinel.parentElement)
    scrollContainer.addEventListener('scroll', syncCompact, { passive: true })
    syncCompact()

    return () => {
      controller.abort()
      observer.disconnect()
      scrollContainer.removeEventListener('scroll', syncCompact)
    }
  }, [hasSections])

  return (
    <>
      <div
        className={clsx(
          'flex flex-col gap-1.5 px-1',
          hasSections ? 'pb-1.5' : 'mb-3 border-b border-(--separator) pb-2.5',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          {currentSdk ? (
            <Link
              href="/overview"
              className="inline-flex min-h-6 min-w-0 items-center gap-1 rounded-sm text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <ArrowLeftIcon aria-hidden="true" className="size-3 shrink-0" />
              <span className="truncate">{t('office.overview')}</span>
            </Link>
          ) : (
            <h2 className="truncate text-xs font-semibold text-foreground">Office SDK</h2>
          )}
          <SidebarVersionSwitcher compact />
        </div>
        {currentSdk && !hasSections ? (
          <h2 className="truncate pt-0.5 text-sm font-semibold text-foreground">{currentSdk.name}</h2>
        ) : null}
      </div>

      {hasSections ? (
        <>
          <div ref={sentinelRef} aria-hidden="true" className="-mb-px h-px" />
          {/* Keep the scroll range stable while the button compacts. */}
          <div
            data-compact={compact}
            data-guide-sidebar-switcher
            className="sticky top-0 z-20 mb-2 h-14 border-b border-(--separator) bg-sidebar py-1.5"
          >
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    ref={sectionButtonRef}
                    className={clsx(
                      'flex w-full items-center gap-2 rounded-md border border-(--separator) bg-card px-2 text-left transition-[height,border-color,background-color,color] duration-150 ease-out hover:border-foreground/20 hover:bg-accent/60 focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:outline-none focus-visible:ring-inset motion-reduce:transition-none',
                      compact ? 'h-9' : 'h-11',
                    )}
                    type="button"
                  />
                }
              >
                <SectionIcon item={currentSection ?? currentSdk} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-tight font-semibold text-foreground">
                    {currentSection?.name ?? (isWebSdk ? labels.products : t('office.modules'))}
                  </span>
                  <span
                    aria-hidden={compact}
                    className={clsx(
                      'block truncate text-[11px] leading-tight text-muted-foreground transition-[height,opacity,visibility] duration-150 ease-out motion-reduce:transition-none',
                      compact ? 'invisible h-0 opacity-0' : 'visible mt-0.5 h-3.5 opacity-100',
                    )}
                  >
                    {currentSection?.description ?? currentSdk?.name}
                  </span>
                </span>
                <ChevronsUpDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-60">
                {!isWebSdk && sdkHref ? (
                  <DropdownMenuItem render={<Link className="min-h-9 justify-between" href={sdkHref} />}>
                    {t('navigation.overview')}
                    {!currentSection ? (
                      <CheckIcon aria-hidden="true" className="ml-auto size-3.5 text-docs-accent" />
                    ) : null}
                  </DropdownMenuItem>
                ) : null}
                {sectionItems.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    render={
                      <Link
                        className="min-h-9 justify-between"
                        href={getGuideSectionSwitchHref(item, pathname) ?? '#'}
                      />
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {item.icon ? <NavIconFrame icon={item.icon} /> : null}
                      <span className="truncate">{item.name}</span>
                    </span>
                    {item.id === currentSection?.id ? (
                      <CheckIcon className="ml-auto size-3.5 text-docs-accent" />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      ) : null}
    </>
  )
}
