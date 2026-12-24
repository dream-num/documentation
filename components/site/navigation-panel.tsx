import type { ReactNode } from 'react'
import { NavigationMenu } from '@base-ui/react/navigation-menu'
import { ArrowRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ProductSketch } from '@/components/home/product-sketch'
import { SdkSketch } from '@/components/home/sdk-sketch'
import { Link, usePathname } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { isPathActive } from '@/lib/locale-path'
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
  product?: string
}

function Tile({ href, children, className, product, onNavigate }: ITileProps) {
  const pathname = usePathname()
  const active = product ? isPathActive(pathname, href) : pathname === href
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      prefetch={false}
      data-product={product}
      aria-current={active ? 'page' : undefined}
      className={clsx(
        'group/tile relative flex min-w-0 items-center gap-2 bg-(--paper) text-[0.8rem] leading-snug font-medium wrap-anywhere text-(--ink) transition-colors outline-none hover:bg-(--wash) focus-visible:bg-(--wash) focus-visible:ring-2 focus-visible:ring-(--drawing) focus-visible:ring-inset aria-[current=page]:bg-(--wash) aria-[current=page]:shadow-[inset_2px_0_var(--product-color,var(--drawing))]',
        className,
      )}
    >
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
              className="group/product min-h-14 justify-between gap-1 py-2 pr-1 pl-3 @md:min-h-24 @md:pl-4 @md:nth-[n+5]:before:home-junction @md:nth-[n+5]:before:-top-[5px] @md:nth-[n+5]:before:-left-[5px]"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-[0.85rem] font-semibold tracking-tight text-(--product-color)">
                  {products[id].label}
                </span>
                <span className="hidden text-[0.735rem] leading-snug font-normal text-pretty text-(--secondary-ink) @md:block">
                  {t(`home.${id}`)}
                </span>
              </span>
              <span className="w-[42%] max-w-20 shrink-0">
                <ProductSketch product={id} compact />
              </span>
            </Tile>
          ))}
          <Tile
            href="/guides/icons"
            onNavigate={onNavigate}
            className="col-span-full min-h-10 gap-1.5 bg-(--wash) px-3 text-xs font-normal text-(--secondary-ink) hover:bg-(--tint)/70 hover:text-(--ink) @md:min-h-9 @md:px-4"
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
      <div className={clsx(grid, '@md:grid-cols-[13rem_1fr_1fr]')}>
        <Tile
          href={href}
          onNavigate={onNavigate}
          className="col-span-2 justify-between bg-(--wash) px-3 py-3 hover:bg-(--tint)/70 @md:col-span-1 @md:row-span-2 @md:flex-col @md:items-start @md:gap-2 @md:px-4 @md:pt-3 @md:pb-4"
        >
          <SdkSketch
            sdk={sdk.id}
            className="pointer-events-none hidden h-21 w-full mask-[radial-gradient(ellipse_70%_72%,#000_60%,transparent)] text-(--drawing) [--green-wash:color-mix(in_srgb,var(--green-ink)_18%,var(--paper))] [--violet-wash:color-mix(in_srgb,var(--violet-ink)_17%,var(--paper))] [background:radial-gradient(circle,var(--dot)_0.65px,transparent_1px)_center/8px_8px] @md:block motion-safe:group-hover/tile:[&>path[stroke-dasharray]]:animate-home-signal"
          />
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
        {sdk.items.map(({ href: url, label, icon: Icon }) => (
          <Tile
            key={url}
            href={url}
            onNavigate={onNavigate}
            className="min-h-16 flex-col items-start justify-center gap-2 px-3 py-3 @md:min-h-23 @md:gap-3 @md:px-4 @md:last:before:home-junction @md:last:before:-top-[5px] @md:last:before:-left-[5px]"
          >
            <Icon
              aria-hidden="true"
              className={clsx(
                'size-[17px] shrink-0 stroke-[1.6]',
                sdk.id === 'server' ? 'text-(--green-ink)' : 'text-(--violet-ink)',
              )}
            />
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
