'use client'

import {
  SiAngular,
  SiAstro,
  SiNextdotjs,
  SiReact,
  SiVuedotjs,
  SiWebcomponentsdotorg,
} from '@icons-pack/react-simple-icons'
import { ArrowRightIcon, ChevronDownIcon, MaximizeIcon, MinimizeIcon, PlayIcon, XIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Spinner from '@/components/animata/spinner'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UniverIcon } from '@/components/univer-icon'
import { Link } from '@/i18n/navigation'
import { ProductSketch } from './product-sketch'

const products = {
  sheets: { label: 'Sheets', icon: 'SheetsMultiIcon' },
  docs: { label: 'Docs', icon: 'DocsMultiIcon' },
  slides: { label: 'Slides', icon: 'SlidesMultiIcon' },
  bases: { label: 'Bases', icon: 'BasesMultiIcon' },
  boards: { label: 'Boards', icon: 'BoardsMultiIcon' },
  pdfs: { label: 'PDFs', icon: 'PdfMultiIcon' },
} as const
export type Product = keyof typeof products
const ids = Object.keys(products) as Product[]
const frameworks = [
  { id: 'react', label: 'React', icon: SiReact, color: 'text-[#087ea4] dark:text-[#61dafb]' },
  { id: 'vue', label: 'Vue', icon: SiVuedotjs, color: 'text-[#42b883] dark:text-[#4fc08d]' },
  { id: 'angular', label: 'Angular', icon: SiAngular, color: 'text-[#dd0031] dark:text-[#ff5277]' },
  { id: 'nextjs', label: 'Next.js', icon: SiNextdotjs, color: 'text-black dark:text-white' },
  { id: 'astro', label: 'Astro', icon: SiAstro, color: 'text-[#bc52ee] dark:text-[#d18bff]' },
  {
    id: 'web-component',
    label: 'Web Components',
    icon: SiWebcomponentsdotorg,
    color: 'text-[#29abe2] dark:text-[#62c5ed]',
  },
]

function Loading() {
  return (
    <div className="grid size-full place-items-center" aria-busy="true">
      <Spinner />
    </div>
  )
}

const editors = {
  sheets: dynamic(() => import('@/components/univer/sheets'), { ssr: false, loading: Loading }),
  docs: dynamic(() => import('@/components/univer/docs'), { ssr: false, loading: Loading }),
  slides: dynamic(() => import('@/components/univer/slides'), { ssr: false, loading: Loading }),
  bases: dynamic(() => import('@/components/univer/bases'), { ssr: false, loading: Loading }),
  boards: dynamic(() => import('@/components/univer/boards'), { ssr: false, loading: Loading }),
  pdfs: dynamic(() => import('@/components/univer/pdfs'), { ssr: false, loading: Loading }),
}

const actionClass =
  'pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-[0.3rem] hover:bg-(--tint) hover:text-(--accent-ink) focus-visible:bg-(--tint) focus-visible:text-(--accent-ink)'

export function Editors() {
  const t = useTranslations()
  const [product, setProduct] = useState<Product | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const fullscreenLabel = fullscreen ? t('home.exitFullscreen') : t('home.enterFullscreen')
  const [layout, setLayout] = useState<'modern' | 'traditional'>('modern')
  const layouts = [
    { value: 'modern', label: t('home.modern') },
    { value: 'traditional', label: t('home.traditional') },
  ] as const
  const trigger = useRef<HTMLButtonElement>(null)
  const workbench = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLElement>(null)
  const Editor = product && editors[product]

  const changeDemo = useCallback(
    (next: Product | null, expand = false) => {
      function update() {
        setProduct(next)
        setFullscreen(expand)
      }

      if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update()
        return
      }

      const transition = document.startViewTransition(() => {
        flushSync(update)
      })
      if (next !== product) transition.types?.add('demo')

      // A newer selection can interrupt the snapshot before the animation starts.
      transition.ready.catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) reportError(error)
      })
    },
    [product],
  )

  useLayoutEffect(() => {
    const panel = workbench.current
    if (!fullscreen || !panel) return

    // Keep the SDK and select portals mounted under body interactive.
    const background: HTMLElement[] = []
    let current: HTMLElement = panel
    while (current.parentElement && current.parentElement !== document.body) {
      for (const sibling of current.parentElement.children) {
        if (sibling instanceof HTMLElement && sibling !== current && !sibling.inert) {
          sibling.inert = true
          background.push(sibling)
        }
      }
      current = current.parentElement
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !event.repeat) {
        changeDemo(product)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      for (const element of background) element.inert = false
    }
  }, [fullscreen, product, changeDemo])

  // Include focus and the final scroll position in the transition's new snapshot.
  useLayoutEffect(() => {
    const panel = workbench.current
    if (!product) {
      trigger.current?.focus()
      return
    }
    if (!panel || !title.current) return
    panel.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'center' })

    // The SDK renders its tablist in a separate React root.
    const observer = new ResizeObserver(([entry]) => {
      panel.style.setProperty('--title-width', `${entry.contentRect.width}px`)
    })
    observer.observe(title.current)
    return () => observer.disconnect()
  }, [product])

  return (
    <>
      <ul className="grid grid-cols-3 gap-px border-y border-(--edge) bg-(--edge) max-[820px]:grid-cols-2 max-[360px]:grid-cols-1 demo-moving:[view-transition-name:match-element]">
        {ids.map((id) => (
          <li
            key={id}
            data-product={id}
            className="group/product relative flex min-h-37 min-w-0 flex-col bg-(--paper) px-(--cell-pad) pt-[1.4rem] pb-4 transition-colors duration-180 focus-within:bg-(--wash) hover:bg-(--wash) max-[360px]:min-h-32 max-[360px]:px-[0.9rem] max-[360px]:pt-4 max-[360px]:pb-[0.6rem] min-[820px]:nth-[n+5]:before:home-junction min-[820px]:nth-[n+5]:before:-top-[5px] min-[820px]:nth-[n+5]:before:-left-[5px] compact-product:min-h-40 compact-product:pt-[0.9rem] compact-product:pb-[0.6rem] compact-product:max-[400px]:px-2.5"
          >
            <ProductSketch product={id} />
            <h3 className="text-[1.1rem] font-semibold tracking-[-0.03em] text-(--product-color) compact-product:text-[0.99rem]">
              <Link className="after:absolute after:inset-0" href={`/guides/${id}`}>
                {products[id].label}
              </Link>
            </h3>
            <p className="mt-[0.2rem] mr-[37%] mb-3 text-[0.815rem] leading-[1.6] text-pretty text-(--secondary-ink) compact-product:mt-[0.15rem] compact-product:mr-0 compact-product:mb-[0.4rem] compact-product:text-[0.755rem]">
              {t(`home.${id}`)}
            </p>
            <div className="relative mt-auto flex w-fit flex-wrap items-center gap-x-4 gap-y-1 text-[0.775rem] font-medium text-(--secondary-ink) max-[1080px]:gap-x-3 max-[580px]:text-[0.73rem] max-[400px]:gap-x-1.5 compact-product:gap-x-2 [&_a]:leading-8 [&_a]:underline-offset-4 [&_a:hover]:text-(--ink) [&_a:hover]:underline">
              <button
                type="button"
                aria-label={`${product === id ? t('home.close') : t('home.tryDemo')} ${products[id].label}`}
                aria-expanded={product === id}
                className="relative flex h-[1.65rem] cursor-pointer scroll-mt-16 items-center justify-center rounded-md border border-(--edge) bg-(--paper) px-2.5 text-(--ink) shadow-[0_1px_2px_#0000000a] transition-colors hover:border-(--drawing) aria-expanded:border-(--ink) aria-expanded:bg-(--ink) aria-expanded:text-(--paper) compact-product:px-1.5 compact-product:max-[400px]:px-1 aria-expanded:[&>span]:invisible"
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  changeDemo(product === id ? null : id)
                }}
              >
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <PlayIcon
                    aria-hidden="true"
                    className="size-2.5 fill-current compact-product:max-[440px]:[&:lang(fr,es,ru)]:hidden"
                  />
                  {t('home.tryDemo')}
                </span>
                {product === id && <XIcon aria-hidden="true" className="absolute size-3.5" />}
              </button>
              <Link
                href={`/guides/${id}/getting-started/installation`}
                aria-label={`${products[id].label} · ${t('home.install')}`}
              >
                {t('home.install')}
              </Link>
              <Link href={`/guides/${id}/getting-started/facade`} aria-label={`${products[id].label} · Facade API`}>
                API
              </Link>
            </div>
          </li>
        ))}
      </ul>
      {/* Anchor the transition at zero height when closed. Reserve the full height while loading. */}
      <div className="box-content h-[min(68svh,44rem)] border-b border-(--edge) [--menu-height:2.6rem] empty:h-0 empty:overflow-clip empty:border-none demo-moving:empty:[view-transition-name:univer-demo] mobile-demo:h-[calc(min(68svh,44rem)+var(--menu-height))]">
        {product && Editor && (
          <div
            ref={workbench}
            tabIndex={-1}
            role="region"
            aria-label={products[product].label}
            data-demo-fullscreen={fullscreen}
            className="home-ribbon relative flex h-full scroll-mt-[54px] flex-col overflow-hidden overscroll-contain bg-(--paper) outline-none [--action-space:5rem] [--divider-gap:1rem] [--tab-padding:0.7rem] [--title-inset:1rem] has-[[data-slot=select-trigger]]:[--action-space:13rem] data-[demo-fullscreen=true]:fixed data-[demo-fullscreen=true]:inset-0 data-[demo-fullscreen=true]:z-45 data-[demo-fullscreen=true]:h-auto max-[600px]:[--action-space:4.5rem] max-[600px]:[--divider-gap:0.625rem] max-[600px]:[--tab-padding:0.375rem] max-[600px]:[--title-inset:0.625rem] max-[600px]:has-[[data-slot=select-trigger]]:[--action-space:11rem] max-[600px]:has-[[data-slot=select-trigger]]:[--tab-padding:0.3125rem]"
          >
            <div
              data-demo-toolbar
              className="flex h-(--menu-height) shrink-0 items-center gap-0.5 border-b border-(--edge) bg-(--wash) pr-2 pl-(--title-inset) max-[600px]:gap-[0.2rem] max-[600px]:pr-[0.15rem]"
            >
              <strong
                ref={title}
                className="mr-auto text-[0.8125rem] leading-4 font-semibold whitespace-nowrap before:mr-1.5 before:inline-block before:size-4 before:align-[-0.1875rem] before:home-emblem"
              >
                <span className="max-[600px]:hidden">Univer </span>
                {products[product].label}
              </strong>
              {product === 'docs' && (
                <Select
                  items={layouts}
                  value={layout}
                  modal={false}
                  onValueChange={(value) => {
                    if (value) setLayout(value)
                  }}
                >
                  <SelectTrigger
                    className="pointer-events-auto me-1.5 max-w-30 min-w-[5.875rem] cursor-pointer rounded-[0.3rem] border-(--edge) bg-(--paper) px-2 text-xs font-medium text-(--ink) shadow-none hover:border-(--drawing) focus-visible:border-(--drawing) aria-expanded:border-(--drawing) data-[size=sm]:h-7 max-[600px]:max-w-[5.875rem] max-[600px]:min-w-0 max-[600px]:gap-1 max-[600px]:px-1.5 dark:bg-(--paper) dark:hover:bg-(--paper) [&_svg]:size-[0.8125rem] aria-expanded:[&_svg]:rotate-180"
                    size="sm"
                    aria-label={t('home.layout')}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" className="min-w-[max(7.5rem,var(--anchor-width))]">
                    {layouts.map(({ value, label }) => (
                      <SelectItem key={value} value={value} className="cursor-pointer text-xs">
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <button
                type="button"
                className={actionClass}
                aria-label={fullscreenLabel}
                title={fullscreenLabel}
                onClick={() => changeDemo(product, !fullscreen)}
              >
                {fullscreen ? (
                  <MinimizeIcon aria-hidden="true" size={15} />
                ) : (
                  <MaximizeIcon aria-hidden="true" size={15} />
                )}
              </button>
              <button
                type="button"
                className={actionClass}
                aria-label={t('home.close')}
                title={t('home.close')}
                onClick={() => changeDemo(null)}
              >
                <XIcon aria-hidden="true" size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden dark:[&_[data-pdf-display-page-id],&_[data-pdf-organizer-page-id]_canvas,&:has([data-pdf-scroll-container])_aside_canvas]:filter-[invert(93%)_hue-rotate(180deg)_brightness(1.09)] [&_header.univer-w-screen]:w-full! [&_header.univer-w-screen]:min-w-0!">
              <Editor documentMode={layout} />
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center border-b border-(--edge) text-[0.8rem] text-(--secondary-ink) max-[1040px]:block max-[580px]:text-xs/normal demo-moving:[view-transition-name:match-element]">
        <h3 id="framework-title" className="px-(--cell-pad) font-semibold text-(--ink) max-[1040px]:py-[0.85rem]">
          {t('home.integrations')}
        </h3>
        <ul
          aria-labelledby="framework-title"
          className="grid flex-1 grid-cols-[repeat(5,minmax(0,1fr))_minmax(0,1.55fr)] border-l border-(--edge) max-[1040px]:grid-cols-3 max-[1040px]:gap-px max-[1040px]:border-t max-[1040px]:border-l-0 max-[1040px]:bg-(--edge) max-[580px]:grid-cols-2 max-[360px]:grid-cols-[45fr_55fr]"
        >
          {frameworks.map(({ id: framework, label, icon: Icon, color }) => (
            <li key={framework}>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger className="group/framework flex min-h-[3.6rem] w-full cursor-pointer items-center justify-center gap-[0.48rem] font-medium whitespace-nowrap transition-colors hover:bg-(--wash) hover:text-(--accent-ink) focus-visible:bg-(--wash) focus-visible:text-(--accent-ink) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--drawing) aria-expanded:bg-(--wash) aria-expanded:text-(--accent-ink) max-[1040px]:min-h-12 max-[1040px]:bg-(--paper) max-[580px]:gap-[0.32rem]">
                  <Icon aria-hidden="true" className={color} size={16} />
                  {label}
                  <ChevronDownIcon
                    aria-hidden="true"
                    size={13}
                    className="opacity-65 group-aria-expanded/framework:rotate-180 group-aria-expanded/framework:opacity-100"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  sideOffset={3}
                  className="max-h-(--available-height) max-w-(--available-width) min-w-44 overflow-y-auto"
                >
                  <div className="mb-1 border-b px-2 pt-[0.4rem] pb-[0.55rem] text-xs font-medium text-muted-foreground">
                    {t('home.integrateIn', { framework: label })}
                  </div>
                  {ids.map((id) => (
                    <DropdownMenuItem
                      key={id}
                      label={products[id].label}
                      className="group/guide min-h-[2.1rem] cursor-pointer gap-[0.6rem] text-[0.8125rem] max-[580px]:min-h-[2.6rem]"
                      render={
                        <Link
                          href={`/guides/${id}/getting-started/integrations/${framework}`}
                          aria-label={`${products[id].label} · ${label}`}
                        />
                      }
                    >
                      <UniverIcon name={products[id].icon} aria-hidden="true" />
                      {products[id].label}
                      <ArrowRightIcon
                        aria-hidden="true"
                        className="ml-auto w-[0.85rem] opacity-45 group-data-highlighted/guide:opacity-100"
                      />
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
