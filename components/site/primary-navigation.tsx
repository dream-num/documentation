'use client'

import { Accordion } from '@base-ui/react/accordion'
import { NavigationMenu } from '@base-ui/react/navigation-menu'
import { ArrowUpRightIcon, ChevronDownIcon, MenuIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Link, usePathname } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { isPathActive } from '@/lib/locale-path'
import { NavigationPanel } from './navigation-panel'

interface INavigationItem {
  href: string
  label: string
  activeHref?: string
  panel?: boolean
}

const triggerClass =
  'group/trigger relative inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-[0.79rem] font-medium whitespace-nowrap text-(--secondary-ink) transition-colors hover:bg-(--wash) hover:text-(--ink) focus-visible:outline-2 focus-visible:outline-ring data-popup-open:bg-(--tint)/70 data-popup-open:text-(--ink) data-current:text-(--ink) data-current:after:absolute data-current:after:inset-x-2 data-current:after:-bottom-2 data-current:after:h-0.5 data-current:after:bg-current xl:px-2.5'

export function PrimaryNavigation({ sdks }: { sdks: INavigationItem[] }) {
  const t = useTranslations('navigation')
  const lang = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const items: INavigationItem[] = [
    { href: '/overview', label: t('overview') },
    ...sdks.map(({ href, label }) => ({ href, label, panel: true })),
    { href: '/reference', label: t('reference'), panel: true },
    { href: '/tools/theme-customizer', activeHref: '/tools', label: t('tools') },
    { href: '/blog', label: t('blog') },
    { href: lang === 'zh-CN' ? 'https://office.univer.ai/zh-CN' : 'https://office.univer.ai', label: t('showcase') },
  ]
  const currentPath =
    pathname === '/playground/theme-customizer' ? '/tools' : isPathActive(pathname, '/errors') ? '/reference' : pathname
  const current = items.find(({ activeHref, href }) => isPathActive(currentPath, activeHref ?? href))
  const close = () => setOpen(false)

  function directLink({ href, label }: INavigationItem, mobile = false) {
    const external = href.startsWith('https://')
    const props = {
      className: mobile
        ? 'flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium aria-[current=page]:text-(--green-ink)'
        : triggerClass,
      'data-current': current?.href === href ? '' : undefined,
      onClick: mobile ? close : undefined,
    }
    const link = external ? (
      <a {...props} href={href} target="_blank" rel="noreferrer">
        {label}
        <ArrowUpRightIcon aria-hidden="true" className="size-3.5 opacity-75" />
      </a>
    ) : (
      <Link {...props} href={href} aria-current={current?.href === href ? 'page' : undefined}>
        {label}
      </Link>
    )
    return mobile ? link : <NavigationMenu.Link closeOnClick active={current?.href === href} render={link} />
  }

  return (
    <>
      <NavigationMenu.Root
        key={pathname}
        aria-label={t('primary-navigation')}
        className="hidden shrink-0 min-[72rem]:block"
        delay={90}
        closeDelay={150}
      >
        <NavigationMenu.List ref={listRef} className="flex items-center">
          {items.map((item) => (
            <NavigationMenu.Item key={item.href} value={item.href}>
              {item.panel ? (
                <>
                  <NavigationMenu.Trigger className={triggerClass} data-current={current === item ? '' : undefined}>
                    {item.label}
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="size-3 opacity-70 group-data-popup-open/trigger:rotate-180 motion-safe:transition-transform"
                    />
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content className="max-h-(--available-height) w-max max-w-full overflow-x-hidden overflow-y-auto overscroll-contain outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 data-[activation-direction=left]:data-ending-style:translate-x-4 data-[activation-direction=left]:data-starting-style:-translate-x-4 data-[activation-direction=right]:data-ending-style:-translate-x-4 data-[activation-direction=right]:data-starting-style:translate-x-4 motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out">
                    <NavigationPanel href={item.href} />
                  </NavigationMenu.Content>
                </>
              ) : (
                directLink(item)
              )}
            </NavigationMenu.Item>
          ))}
        </NavigationMenu.List>
        <NavigationMenu.Portal>
          <NavigationMenu.Positioner
            anchor={listRef}
            align="center"
            sideOffset={15}
            collisionPadding={16}
            className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) home-palette before:absolute before:inset-x-0 before:-top-4 before:h-4 data-instant:transition-none motion-safe:transition-[left,top] motion-safe:duration-240 motion-safe:ease-out max-[72rem]:hidden"
          >
            <NavigationMenu.Popup className="relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-xl bg-(--paper) text-(--ink) shadow-[0_12px_36px_-12px_#0003,0_2px_6px_#00000008] ring-1 ring-(--edge) outline-none data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:-translate-y-1 data-starting-style:scale-[.99] data-starting-style:opacity-0 motion-safe:transition-[width,height,opacity,translate,scale] motion-safe:duration-240 motion-safe:ease-out">
              <NavigationMenu.Viewport className="relative size-full overflow-hidden rounded-[inherit]" />
            </NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label={t('open-site-navigation')}
          className="order-last grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-(--secondary-ink) hover:bg-(--wash) focus-visible:outline-2 min-[72rem]:hidden"
        >
          <MenuIcon aria-hidden="true" className="size-[18px]" />
        </SheetTrigger>
        <SheetContent side="right" className="w-[min(25rem,100vw)] gap-0 home-palette">
          <SheetTitle className="flex min-h-13 items-center gap-2 border-b border-(--edge) px-5 text-sm">
            <span aria-hidden="true" className="size-4 home-emblem" />
            {t('site-navigation')}
          </SheetTitle>
          <nav className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-6" aria-label={t('primary-navigation')}>
            <Accordion.Root
              defaultValue={current?.panel ? [current.href] : pathname === '/' ? ['/guides'] : []}
              className="divide-y divide-(--edge)"
            >
              {items.map((item) =>
                item.panel ? (
                  <Accordion.Item key={item.href} value={item.href}>
                    <Accordion.Header>
                      <Accordion.Trigger
                        className={clsx(
                          'group flex min-h-12 w-full items-center justify-between px-1 text-sm font-medium',
                          current === item && 'font-semibold',
                        )}
                      >
                        {item.label}
                        <ChevronDownIcon
                          aria-hidden="true"
                          className="size-4 text-(--secondary-ink) group-data-panel-open:rotate-180 motion-safe:transition-transform"
                        />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-200">
                      <div className="pb-4">
                        <NavigationPanel href={item.href} onNavigate={close} />
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                ) : (
                  <div key={item.href}>{directLink(item, true)}</div>
                ),
              )}
            </Accordion.Root>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  )
}
