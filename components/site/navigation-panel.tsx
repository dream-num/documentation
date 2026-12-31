import type { ReactNode } from 'react'
import { NavigationMenu } from '@base-ui/react/navigation-menu'
import { ArrowRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { isPathActive } from '@/lib/locale-path'
import type { NavigationScene } from './navigation-sketch'
import type { Product } from './office-links'
import { NavigationSketch } from './navigation-sketch'
import { productIds, products, sdkSections } from './office-links'

interface INavigationPanelProps {
  href: string
  onNavigate?: () => void
}

interface ITileProps {
  href: string
  children: ReactNode
  className?: string
  onNavigate?: () => void
  product?: Product
  scene?: NavigationScene
}

function Tile({ href, children, className, product, scene = product, onNavigate }: ITileProps) {
  const pathname = usePathname()
  const active =
    product || href === '/errors' || href === '/reference/facade' ? isPathActive(pathname, href) : pathname === href
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      prefetch={false}
      data-product={product}
      aria-current={active ? 'page' : undefined}
      className={clsx(
        'group/tile relative isolate flex min-w-0 gap-2 bg-(--paper) text-[0.8rem] leading-snug font-medium wrap-anywhere text-(--ink) outline-none [--scene-color:var(--product-color,var(--sdk-color,var(--drawing)))] focus-visible:ring-2 focus-visible:ring-(--scene-color) focus-visible:ring-inset aria-[current=page]:shadow-[inset_2px_0_var(--scene-color)]',
        'after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:bg-(--scene-color) after:opacity-0 hover:after:opacity-10 focus-visible:after:opacity-10 active:after:opacity-10 aria-[current=page]:bg-(--wash) motion-safe:after:transition-opacity motion-safe:after:duration-200 dark:hover:after:opacity-15 dark:focus-visible:after:opacity-15',
        className,
      )}
    >
      {scene && <NavigationSketch scene={scene} />}
      {children}
    </Link>
  )
  return onNavigate ? link : <NavigationMenu.Link closeOnClick active={active} render={link} />
}

export function NavigationPanel({ href, onNavigate }: INavigationPanelProps) {
  const t = useTranslations()
  const sdk = sdkSections.find(({ id }) => href === `/${id}`)
  const grid =
    'grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-(--edge) bg-(--edge) @md:rounded-none @md:border-0'

  if (href === '/reference') {
    return (
      <div className={clsx('@container', onNavigate ? 'w-full' : 'w-[29rem]')}>
        <div className={grid}>
          <Tile
            href="/reference/facade"
            onNavigate={onNavigate}
            scene="home.examples"
            className="min-h-21 items-start p-3 [--sdk-color:var(--green-ink)] @md:min-h-28 @md:p-4"
          >
            Facade API
          </Tile>
          <Tile
            href="/errors"
            onNavigate={onNavigate}
            scene="home.inspection"
            className="min-h-21 items-start p-3 [--sdk-color:var(--violet-ink)] @md:min-h-28 @md:p-4"
          >
            {t('navigation.error-lookup')}
          </Tile>
        </div>
      </div>
    )
  }

  if (href === '/guides') {
    return (
      <div className={clsx('@container', onNavigate ? 'w-full' : 'w-[40.5rem]')}>
        <div className={clsx(grid, '@md:grid-cols-3')}>
          {productIds.map((id) => (
            <Tile
              key={id}
              href={`/guides/${id}`}
              onNavigate={onNavigate}
              product={id}
              className="min-h-18 items-start p-3 @md:min-h-28 @md:p-4 @md:nth-[n+5]:before:home-junction @md:nth-[n+5]:before:-top-[5px] @md:nth-[n+5]:before:-left-[5px]"
            >
              <span className="flex min-w-0 flex-col gap-1 @md:max-w-[73%]">
                <span className="text-[0.85rem] font-semibold tracking-tight text-(--product-color) group-hover/tile:text-[color-mix(in_srgb,var(--product-color)_84%,var(--ink))] group-focus-visible/tile:text-[color-mix(in_srgb,var(--product-color)_84%,var(--ink))]">
                  {products[id].label}
                </span>
                <span className="hidden text-[0.735rem] leading-snug font-normal text-pretty text-(--secondary-ink) @md:block">
                  {t(`home.${id}`)}
                </span>
              </span>
            </Tile>
          ))}
          <Tile
            href="/guides/icons"
            onNavigate={onNavigate}
            className="col-span-full min-h-10 items-center gap-1.5 bg-(--wash) px-3 text-xs font-normal text-(--secondary-ink) hover:text-(--ink) @md:min-h-9 @md:px-4"
          >
            <span className="size-3 home-emblem" aria-hidden="true" />
            Univer Icons
            <ArrowRightIcon
              aria-hidden="true"
              className="size-3 opacity-70 group-hover/tile:translate-x-0.5 motion-safe:transition-transform"
            />
          </Tile>
        </div>
      </div>
    )
  }

  if (!sdk) return null

  return (
    <div className={clsx('@container', onNavigate ? 'w-full' : 'w-[35rem]')}>
      <div
        className={clsx(
          grid,
          '@md:grid-cols-[13rem_1fr_1fr]',
          sdk.id === 'server' ? '[--sdk-color:var(--green-ink)]' : '[--sdk-color:var(--violet-ink)]',
        )}
      >
        <Tile
          href={href}
          onNavigate={onNavigate}
          scene={sdk.id}
          className="col-span-2 items-center px-3 py-3 @md:col-span-1 @md:row-span-2 @md:items-start @md:p-4 @md:pb-22"
        >
          <span className="flex w-full flex-col gap-1.5">
            <span className="flex items-center justify-between gap-2 text-[0.84rem] font-semibold tracking-tight @md:text-[0.9rem]">
              {onNavigate ? t('navigation.overview') : sdk.title}
              <ArrowRightIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 group-hover/tile:translate-x-0.5 motion-safe:transition-transform"
              />
            </span>
            <span className="hidden text-xs leading-relaxed font-normal text-pretty text-(--secondary-ink) @md:block">
              {t(sdk.summary)}
            </span>
          </span>
        </Tile>
        {sdk.items.map(({ href: url, label }) => (
          <Tile
            key={url}
            href={url}
            onNavigate={onNavigate}
            scene={label}
            className="min-h-21 items-start p-3 pr-7 @md:min-h-25 @md:p-4 @md:pr-8 @md:last:before:home-junction @md:last:before:-top-[5px] @md:last:before:-left-[5px]"
          >
            {t(label)}
            <ArrowRightIcon
              aria-hidden="true"
              className="absolute top-4 right-4 size-3.5 text-(--secondary-ink) opacity-0 group-hover/tile:translate-x-0.5 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 motion-safe:transition-[opacity,translate]"
            />
          </Tile>
        ))}
      </div>
    </div>
  )
}
