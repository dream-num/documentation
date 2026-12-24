import type { ReactNode } from 'react'
import { SiGithub, SiModelcontextprotocol } from '@icons-pack/react-simple-icons'
import {
  ArrowLeftRightIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookTextIcon,
  BracesIcon,
  ChevronRightIcon,
  CloudUploadIcon,
  ExternalLinkIcon,
  FerrisWheelIcon,
  FilePenLineIcon,
  GitPullRequestIcon,
  HistoryIcon,
  MenuIcon,
  PaletteIcon,
  ScanEyeIcon,
  ScanSearchIcon,
  Settings2Icon,
  StampIcon,
  TagIcon,
  UsersIcon,
} from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Product } from '@/components/home/editors'
import type { Locale } from '@/i18n/routing'
import { getPrimaryNavigationLinks } from '@/components/docs-shell/primary-navigation'
import { GuidesSearch } from '@/components/guides/search'
import { ClosingCTA } from '@/components/home/closing-cta'
import { Editors } from '@/components/home/editors'
import { FacadeExamples } from '@/components/home/facade-examples'
import { HeroCircuit } from '@/components/home/hero-circuit'
import { IconSamples } from '@/components/home/icon-samples'
import { LogoCloud } from '@/components/home/logo-cloud'
import { ProjectSketch } from '@/components/home/project-sketch'
import { SdkSketch } from '@/components/home/sdk-sketch'
import { Showcase } from '@/components/home/showcase'
import { Logo } from '@/components/logo'
import { CopyCodeButton } from '@/components/mdx/copy-code-button'
import { SiteLanguageSwitcher } from '@/components/site/language-switcher'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { formatLocalDate } from '@/lib/dayjs'
import { createGuideNavigation } from '@/lib/guides/navigation'
import { guideNavigationSource } from '@/lib/guides/navigation-source'
import { stripLocalePrefix } from '@/lib/locale-path'
import { getActiveBlogPages } from '@/lib/source'
import { messagesByLocale } from '@/messages'
import pkg from '@/package.json'
import iconCatalog from '@/public/assets/icons/catalog.json'

interface IProps {
  params: Promise<{ lang: Locale }>
}

export async function generateMetadata({ params }: IProps) {
  const { lang } = await params
  const t = await getTranslations({ locale: lang })
  return { title: { absolute: t('home.title') }, description: t('office.overview-description') }
}

function OfficeActions({ href, start, showcaseHref }: { href: string; start: string; showcaseHref: string }) {
  const actionClass =
    'inline-flex min-h-[2.2rem] items-center justify-center gap-2 rounded-[0.4rem] border px-4 py-[0.35rem] text-[0.815rem] leading-normal font-[530] shadow-[0_2px_4px_#0000000a] transition-[border-color,box-shadow] duration-180 hover:border-(--drawing) hover:shadow-[0_2px_9px_#0000001f] max-[600px]:px-[0.73rem] max-[600px]:text-[0.8rem] max-[370px]:gap-[0.32rem] max-[370px]:px-[0.55rem] max-[370px]:text-[0.75rem] [&_svg]:size-[0.95rem]'
  return (
    <div className="flex flex-wrap justify-center gap-3 px-2 max-[600px]:gap-[0.7rem] max-[370px]:gap-2 max-[370px]:px-0">
      <Link className={`${actionClass} border-(--ink) bg-(--ink) text-(--paper)`} href={href}>
        <BookTextIcon aria-hidden="true" />
        {start}
      </Link>
      <a
        className={`${actionClass} border-(--edge) bg-(--paper) text-(--ink)`}
        href={showcaseHref}
        target="_blank"
        rel="noreferrer"
      >
        <FerrisWheelIcon aria-hidden="true" />
        Showcase
      </a>
    </div>
  )
}

const sectionClass =
  'relative scroll-mt-14 before:home-junction before:-top-[5px] before:-left-[5px] after:home-junction after:-top-[5px] after:-right-[5px]'
const sectionTitleClass = 'text-[1.18rem] leading-[1.45] font-[620] tracking-[-0.035em] max-[600px]:text-[1.1rem]'
const resourceClass =
  'flex min-h-9 items-center gap-2 text-[0.815rem] font-medium underline-offset-4 hover:underline transition-colors duration-180 hover:text-(--accent-ink) focus-visible:text-(--accent-ink) max-[820px]:min-h-[2.7rem] max-[820px]:py-[0.45rem] max-[820px]:text-[0.8rem] max-[820px]:wrap-anywhere max-[370px]:gap-[0.3rem] max-[370px]:text-[0.75rem] [&_svg]:shrink-0 [&_svg]:stroke-[1.65] [&_svg]:text-(--drawing)'

const mcpUrl = 'https://docs.univer.ai/mcp/docs'
const iconGuides = [
  { slug: 'react', name: 'React' },
  { slug: 'vue', name: 'Vue 3' },
  { slug: 'canvas', name: 'Canvas 2D' },
  { slug: 'ai', name: 'MCP' },
]
const projects = [
  { id: 'openworkspace', slug: 'openworkspace', name: 'Open Workspace', repository: 'openworkspace' },
  { id: 'officelab', slug: 'office-lab', name: 'OfficeLab', repository: 'officelab' },
  { id: 'copilot', slug: 'copilot', name: 'Office Copilot', repository: 'univer-office-copilot' },
  { id: 'cli', slug: 'cli', name: 'Univer CLI', repository: 'univer-cli' },
] as const

function SectionHeading({ id, title, href, label }: { id: string; title: string; href: string; label: string }) {
  const external = href.startsWith('https://')
  const Arrow = external ? ArrowUpRightIcon : ArrowRightIcon
  return (
    <div className="group/heading flex min-h-[4.1rem] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-(--cell-pad) py-3 max-[600px]:min-h-[3.45rem] max-[600px]:gap-x-3 demo-moving:[view-transition-name:match-element]">
      <h2 className={sectionTitleClass} id={id}>
        {title}
      </h2>
      <span
        aria-hidden="true"
        className="home-leader group-has-[>a:focus-visible]/heading:[--leader-ink:color-mix(in_srgb,var(--drawing)_68%,transparent)] group-has-[>a:hover]/heading:[--leader-ink:color-mix(in_srgb,var(--drawing)_68%,transparent)] max-[420px]:hidden"
      />
      <Link
        className="group/link flex items-center gap-[0.45rem] text-[0.8rem] whitespace-nowrap text-(--secondary-ink) transition-colors duration-180 hover:text-(--accent-ink) focus-visible:text-(--accent-ink) [&_svg]:size-[0.92rem] [&_svg]:shrink-0 [&_svg]:motion-safe:transition-transform [&_svg]:motion-safe:duration-180"
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
      >
        {label}{' '}
        <Arrow
          aria-hidden="true"
          className={
            external
              ? 'group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-focus-visible/link:translate-x-0.5 group-focus-visible/link:-translate-y-0.5'
              : 'group-hover/link:translate-x-0.5 group-focus-visible/link:translate-x-0.5'
          }
        />
      </Link>
    </div>
  )
}

export default async function Page({ params }: IProps) {
  const { lang } = await params
  const t = await getTranslations({ locale: lang })

  const showcaseHref = lang === 'zh-CN' ? 'https://office.univer.ai/zh-CN' : 'https://office.univer.ai'
  const posts = getActiveBlogPages(lang)
    .toSorted((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime())
    .slice(0, 3)

  function productLink(product: Product) {
    return (text: ReactNode) => (
      <Link
        href={`/guides/${product}`}
        className="font-[530] whitespace-nowrap text-(--product-color) underline decoration-current/25 decoration-1 underline-offset-[0.25em] hover:decoration-current"
        data-product={product}
        title={t(`home.${product}`)}
      >
        {text}
      </Link>
    )
  }

  const locales = routing.locales.map((locale) => ({
    displayName: messagesByLocale[locale].common['display-name'],
    locale,
  }))
  const guideNavigation = createGuideNavigation(guideNavigationSource.pageTree[lang], '')
  const navigationLabels = {
    blog: t('navigation.blog'),
    overview: t('navigation.overview'),
    primary: t('navigation.primary-navigation'),
    showcase: t('navigation.showcase'),
    tools: t('navigation.tools'),
  }
  const navigation = getPrimaryNavigationLinks(guideNavigation.items, navigationLabels).map(({ text, url }) => ({
    href: url,
    label: (
      <>
        {text}
        {url.startsWith('https://') && <ExternalLinkIcon aria-hidden="true" className="ml-1 inline size-3" />}
      </>
    ),
  }))
  const sdks = [
    {
      id: 'server',
      title: 'Server SDK',
      summary: t('home.serverSummary'),
      items: [
        { href: '/server/collaboration/quick-start', icon: UsersIcon, label: t('home.collaboration') },
        { href: '/server/import-export', icon: ArrowLeftRightIcon, label: t('home.exchange') },
        { href: '/server/collaboration/extensions/history', icon: HistoryIcon, label: t('home.history') },
        { href: '/server/deployment', icon: CloudUploadIcon, label: t('home.deployment') },
      ],
    },
    {
      id: 'ai',
      title: 'AI SDK',
      summary: t('home.aiSummary'),
      items: [
        { href: '/ai/content-operations', icon: FilePenLineIcon, label: t('home.operations') },
        { href: '/ai/worktree', icon: GitPullRequestIcon, label: t('home.review') },
        { href: '/ai/visual-inspection', icon: ScanEyeIcon, label: t('home.inspection') },
        { href: '/ai/examples', icon: BracesIcon, label: t('home.examples') },
      ],
    },
  ] as const
  const tools = [
    { href: '/tools/initialization-generator', icon: Settings2Icon, label: t('tools.initialization-generator') },
    { href: '/tools/theme-customizer', icon: PaletteIcon, label: t('tools.theme-customizer') },
    { href: '/tools/snapshot-inspector', icon: ScanSearchIcon, label: t('tools.snapshot-inspector') },
    { href: '/tools/watermark-generator', icon: StampIcon, label: t('tools.watermark-generator') },
  ]

  return (
    <div className="bg-(--paper) text-[0.8125rem] text-(--ink) home-palette [--cell-pad:1.5rem] [--directory-gap:1.5rem] [--hub-offset:32px] [--hub-size:48px] max-[1080px]:[--cell-pad:1rem] max-[1024px]:[--directory-gap:1.25rem] max-[1024px]:[--hub-offset:24px] max-[1024px]:[--hub-size:38px] max-[600px]:[--cell-pad:0.85rem]">
      <header className="sticky top-0 z-40 border-b border-(--edge) bg-(--paper) demo-moving:[view-transition-name:demo-header]">
        <div className="mx-auto flex h-[54px] w-(--home-width) items-center gap-4 text-[0.78rem] max-[1080px]:gap-[0.6rem] max-[600px]:h-[3.1rem] max-[600px]:gap-[0.35rem] max-[600px]:text-[0.73rem] [&_a:hover]:text-(--accent-ink)">
          <Link aria-label={t('navigation.univer-home')} href="/">
            <Logo className="h-6 w-auto max-[600px]:w-20" />
          </Link>
          <nav
            aria-label={navigationLabels.primary}
            className="ml-[clamp(0rem,5vw-3.4rem,0.8rem)] flex items-center gap-[clamp(0.85rem,5vw-2.5rem,1.35rem)] font-medium whitespace-nowrap text-(--secondary-ink) max-[1080px]:hidden"
          >
            {navigation.map(({ href, label }) => (
              <Link href={href} key={href}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 items-center">
            <GuidesSearch
              lang={lang}
              triggerClassName="mr-2 w-52 min-w-0 shrink cursor-pointer gap-[0.45rem] border border-(--edge) bg-(--wash) text-[0.76rem] font-normal text-(--secondary-ink) transition-colors hover:border-(--drawing) hover:bg-(--wash) hover:text-(--ink) has-[>svg]:px-0 min-[600px]:has-[>svg]:pr-[0.35rem] min-[600px]:has-[>svg]:pl-[0.6rem] min-[600px]:[&>span]:block min-[600px]:[&>kbd]:block [&>kbd]:border-(--edge) [&>kbd]:bg-(--paper) max-[600px]:mr-0 max-[600px]:w-8 max-[600px]:border-none max-[600px]:bg-transparent max-[600px]:[&_svg]:size-4"
              triggerLabel={t('home.search')}
            />
            <a
              className="grid size-8 cursor-pointer place-items-center rounded-[5px] text-(--secondary-ink) hover:text-(--accent-ink)"
              href="https://github.com/dream-num/univer"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <SiGithub aria-hidden="true" size={16} />
            </a>
            <SiteLanguageSwitcher
              currentLabel={t('navigation.current-locale')}
              label={t('common.choose-language')}
              lang={lang}
              locales={locales}
            />
            <ThemeSwitcher label={t('common.choose-theme')} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="hidden size-8 cursor-pointer place-items-center rounded-[5px] text-(--secondary-ink) hover:text-(--accent-ink) max-[1080px]:grid"
              aria-label={t('navigation.open-site-navigation')}
            >
              <MenuIcon size={17} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {navigation.map(({ href, label }) => (
                <DropdownMenuItem key={href} render={<Link href={href} />}>
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main>
        <header className="home-grid relative isolate px-[20%] pt-[clamp(3.25rem,4.2vw,4.5rem)] pb-25 text-center max-[1024px]:px-[6%] max-[1024px]:pt-[3.4rem] max-[1024px]:pb-21 max-[600px]:px-[1.15rem] max-[600px]:pt-[2.65rem] demo-moving:[view-transition-name:match-element] [&:lang(ko)]:wrap-anywhere [&:lang(ko)]:break-keep">
          <HeroCircuit />
          <span
            className="pointer-events-none absolute bottom-(--hub-offset) left-1/2 grid size-(--hub-size) -translate-x-1/2 translate-y-1/2 place-items-center rounded-[10px] border border-(--edge) bg-(--paper) before:size-1/2 before:home-emblem max-[1024px]:rounded-lg"
            aria-hidden="true"
          />
          <a
            href={`https://github.com/dream-num/univer/releases/tag/v${pkg.version}`}
            className="inline-flex items-center gap-[0.44rem] rounded-full border border-(--edge) bg-(--paper) py-[0.2rem] pr-[0.55rem] pl-[0.7rem] text-[0.76rem] font-medium text-(--secondary-ink) hover:text-(--accent-ink) max-[600px]:text-[0.71rem] [&>svg:first-child]:text-(--accent-ink)"
          >
            <TagIcon size={13} aria-hidden="true" />
            <span>{t('home.release', { version: pkg.version })}</span>
            <ChevronRightIcon size={13} aria-hidden="true" />
          </a>
          <h1 className="mx-auto my-5 max-w-3xl text-[clamp(2.35rem,3.7vw,3.2rem)] leading-[1.16] font-[530] tracking-[-0.04em] text-balance wrap-anywhere whitespace-pre-line max-[1024px]:text-[clamp(2rem,5.4vw,2.7rem)] max-[600px]:my-[1.15rem] max-[600px]:text-[clamp(1.7rem,8.5vw,2.35rem)] max-[600px]:leading-[1.2]">
            {t('home.slogan')}
          </h1>
          <p className="mx-auto mb-[1.55rem] max-w-[46rem] text-[0.9rem] leading-[1.8] text-pretty text-[#596274] max-[600px]:mb-[1.35rem] max-[600px]:text-[0.82rem] dark:text-[#a7b1c3]">
            {t('home.description')}{' '}
            <span className="block text-balance">
              {t.rich('home.products', {
                sheets: productLink('sheets'),
                docs: productLink('docs'),
                slides: productLink('slides'),
                bases: productLink('bases'),
                boards: productLink('boards'),
                pdfs: productLink('pdfs'),
              })}
            </span>
          </p>
          <OfficeActions href="/overview" start={t('office.start')} showcaseHref={showcaseHref} />
        </header>
        <div className="relative mx-auto mt-(--directory-gap) w-(--home-width) border-x border-t border-(--edge) before:absolute before:bottom-[calc(100%-3px)] before:left-1/2 before:h-[calc(var(--directory-gap)+var(--hub-offset)-var(--hub-size)/2+4px)] before:w-[7px] before:-translate-x-1/2 before:[background:radial-gradient(circle_at_50%_calc(100%-3.5px),var(--paper)_1.5px,var(--drawing)_2.5px,transparent_3.5px),linear-gradient(var(--edge),var(--edge))_top_center/1px_calc(100%-4px)_no-repeat]">
          <section className={sectionClass} id="web" aria-labelledby="web-title">
            <SectionHeading id="web-title" title="Web SDK" href="/overview/get-started" label={t('home.start')} />
            <Editors />
          </section>
          {sdks.map(({ id, title, summary, items }) => (
            <section
              className={`${sectionClass} group/sdk border-b border-(--edge) pt-6 pr-[calc(var(--sketch-size)+var(--cell-pad)+0.75rem)] pb-[1.1rem] pl-(--cell-pad) [--sketch-size:min(33%,21rem)] max-[1080px]:[--sketch-size:30%] max-[1024px]:pt-[1.1rem] max-[1024px]:pr-(--cell-pad) max-[1024px]:pb-[0.8rem] max-[1024px]:[--sketch-size:min(36%,14rem)] demo-moving:[view-transition-name:match-element]`}
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
            >
              <div className="flex items-center gap-[1.1rem] max-[600px]:min-h-[clamp(2.45rem,13vw,4rem)] max-[600px]:flex-wrap max-[600px]:gap-x-3 max-[600px]:gap-y-0 max-[600px]:pr-[calc(var(--sketch-size)+1rem)]">
                <h2 className={sectionTitleClass} id={`${id}-title`}>
                  {title}
                </h2>
                <Link
                  className="flex min-h-6 items-center gap-[0.35rem] text-[0.78rem] text-(--secondary-ink) hover:text-(--accent-ink) focus-visible:text-(--accent-ink) max-[600px]:text-[0.75rem] [&_svg]:size-[0.9rem]"
                  href={`/${id}`}
                  aria-labelledby={`${id}-title ${id}-overview`}
                >
                  <span id={`${id}-overview`}>{t('navigation.overview')}</span>
                  <ArrowRightIcon aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-[0.4rem] mb-[0.86rem] text-[0.83rem] leading-[1.65] text-pretty text-(--secondary-ink) max-[1024px]:mb-[0.65rem] max-[1024px]:pr-[calc(var(--sketch-size)+0.8rem)] max-[600px]:pr-0 max-[600px]:text-balance">
                {summary}
              </p>
              <ul className="grid grid-cols-[repeat(4,minmax(0,max-content))] gap-x-5 max-[1080px]:gap-x-[1.1rem] max-[820px]:grid-cols-2 max-[820px]:gap-x-[0.6rem]">
                {items.map(({ href, icon: Icon, label }) => (
                  <li key={href}>
                    <Link className={`${resourceClass} h-full wrap-anywhere hyphens-auto`} href={href}>
                      <Icon aria-hidden="true" className="size-4" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <SdkSketch
                sdk={id}
                className="pointer-events-none absolute top-1/2 right-(--cell-pad) w-(--sketch-size) -translate-y-1/2 mask-[radial-gradient(ellipse_57%_61%,#000_73%,transparent)] text-(--drawing) [--green-wash:color-mix(in_srgb,var(--green-ink)_18%,var(--paper))] [--violet-wash:color-mix(in_srgb,var(--violet-ink)_17%,var(--paper))] [background:radial-gradient(circle,var(--dot)_0.7px,transparent_1px)_center/8px_8px] max-[1024px]:top-[0.7rem] max-[1024px]:translate-y-0 max-[600px]:top-4 motion-safe:group-focus-within/sdk:[&>path[stroke-dasharray]]:animate-home-signal motion-safe:group-hover/sdk:[&>path[stroke-dasharray]]:animate-home-signal"
              />
            </section>
          ))}
          <section
            className={`${sectionClass} flex items-center justify-between gap-6 border-b border-(--edge) px-(--cell-pad) py-5 max-[800px]:flex-col max-[800px]:items-start max-[800px]:gap-3 demo-moving:[view-transition-name:match-element]`}
            id="icons"
            aria-labelledby="icons-title"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <h2 id="icons-title" className={sectionTitleClass}>
                  <Link href="/guides/icons" className="underline-offset-4 hover:underline">
                    Univer Icons
                  </Link>
                </h2>
                <Link
                  className="flex min-h-6 items-center gap-1 text-[0.78rem] text-(--secondary-ink) hover:text-(--accent-ink)"
                  href="/guides/icons/all-icons"
                >
                  {t('home.browseIcons', { count: iconCatalog.icons.length })}
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <ul className="mt-1.5 flex flex-wrap items-center divide-x divide-(--edge) text-[0.8rem] font-medium max-[400px]:text-xs">
                {iconGuides.map(({ slug, name }) => (
                  <li key={slug} className="px-3.5 first:pl-0 last:pr-0 max-[400px]:px-2.5">
                    <Link
                      href={`/guides/icons/${slug}`}
                      aria-label={`Univer Icons · ${name}`}
                      className="py-2 underline-offset-4 hover:underline"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <IconSamples />
          </section>
          <section
            className={`${sectionClass} flex items-center gap-9 border-b border-(--edge) bg-(--wash) px-(--cell-pad) py-4 max-[1080px]:gap-4 max-[820px]:block demo-moving:[view-transition-name:match-element]`}
            id="tools"
            aria-labelledby="tools-title"
          >
            <h2
              className="border-r border-(--edge) pr-9 text-[0.88rem] font-semibold max-[1080px]:pr-4 max-[820px]:mb-[0.45rem] max-[820px]:border-none max-[820px]:pr-0"
              id="tools-title"
            >
              {t('navigation.tools')}
            </h2>
            <ul className="flex flex-1 items-center justify-between gap-[0.8rem] max-[820px]:grid max-[820px]:grid-cols-2 max-[820px]:gap-x-[0.6rem] max-[820px]:gap-y-0">
              {tools.map(({ href, icon: Icon, label }) => (
                <li key={href}>
                  <Link className={resourceClass} href={href}>
                    <Icon aria-hidden="true" className="size-[1.15rem]" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section
            className={`${sectionClass} border-b border-(--edge)`}
            id="showcase"
            aria-labelledby="showcase-title"
          >
            <SectionHeading id="showcase-title" title="Showcase" href={showcaseHref} label={t('home.showcase.all')} />
            <Showcase lang={lang} href={showcaseHref} />
          </section>
          <section className={`${sectionClass} border-b border-(--edge)`} id="facade" aria-labelledby="facade-title">
            <SectionHeading
              id="facade-title"
              title="Facade API"
              href="/reference/facade"
              label={t('navigation.reference')}
            />
            <FacadeExamples lang={lang} />
          </section>
          <section
            className={`${sectionClass} flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-(--edge) px-(--cell-pad) py-5 demo-moving:[view-transition-name:match-element]`}
            id="sdk-mcp"
            aria-labelledby="mcp-title"
          >
            <div className="min-w-0 flex-1 basis-96">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 max-[370px]:gap-x-2">
                <h2 id="mcp-title" className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-tight">
                  <SiModelcontextprotocol aria-hidden="true" size={17} />
                  Univer SDK MCP
                </h2>
                <Link
                  className="inline-flex items-center gap-1 text-[0.78rem] text-(--secondary-ink) hover:text-(--accent-ink)"
                  href="/overview/mcp"
                >
                  {t('home.connect')} <ArrowRightIcon aria-hidden="true" size={14} />
                </Link>
              </div>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-pretty text-(--secondary-ink)">
                {t('home.mcpSummary')}
              </p>
            </div>
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-(--edge) bg-(--wash) py-1 pr-1 pl-3 max-[800px]:w-full max-[370px]:gap-1 max-[370px]:pl-2">
              <code className="font-mono text-xs wrap-anywhere select-all max-[370px]:text-[0.68rem]">{mcpUrl}</code>
              <CopyCodeButton code={mcpUrl} label={t('home.copyMcp')} />
            </div>
          </section>
          <section
            className={`${sectionClass} border-b border-(--edge)`}
            id="examples"
            aria-labelledby="examples-title"
          >
            <SectionHeading
              id="examples-title"
              title={t('home.projects')}
              href="/overview/examples"
              label={t('home.allProjects')}
            />
            <ul className="grid grid-cols-2 gap-px border-t border-(--edge) bg-(--edge) max-[760px]:grid-cols-1 demo-moving:[view-transition-name:match-element]">
              {projects.map(({ id, slug, name, repository }) => (
                <li
                  key={id}
                  className="group/project relative min-w-0 bg-(--paper) px-(--cell-pad) pt-3 pb-6 transition-colors focus-within:bg-(--wash) hover:bg-(--wash) max-[760px]:min-h-27 max-[760px]:py-4 max-[760px]:pr-[36%]"
                >
                  <ProjectSketch project={id} />
                  <div className="mt-3 flex items-center gap-2 max-[760px]:mt-0">
                    <h3 className="text-base font-semibold tracking-[-0.025em] max-[760px]:text-[0.93rem]">
                      <Link
                        href={`/overview/examples/${slug}`}
                        className="after:absolute after:inset-0 hover:text-(--accent-ink)"
                      >
                        {name}
                      </Link>
                    </h3>
                    <a
                      className="relative ml-auto grid size-7 shrink-0 place-items-center text-(--secondary-ink) hover:text-(--accent-ink)"
                      href={`https://github.com/dream-num/${repository}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${name} · ${t('docs.open-in-github')}`}
                      title={t('docs.open-in-github')}
                    >
                      <SiGithub size={15} aria-hidden="true" />
                    </a>
                  </div>
                  <p className="mt-1.5 text-[0.815rem] leading-[1.65] text-balance text-(--secondary-ink) max-[760px]:text-[0.78rem] [&:lang(zh,ko)]:wrap-anywhere [&:lang(zh,ko)]:break-keep">
                    {t(`home.${id}`)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          {posts.length > 0 && (
            <section
              className={`${sectionClass} border-b border-(--edge)`}
              id="articles"
              aria-labelledby="articles-title"
            >
              <SectionHeading id="articles-title" title={t('blog.recent')} href="/blog" label={t('navigation.blog')} />
              <ol className="divide-y divide-(--edge) border-t border-(--edge) demo-moving:[view-transition-name:match-element]">
                {posts.map(({ url, data }) => (
                  <li key={url}>
                    <Link
                      href={stripLocalePrefix(url)}
                      className="group/post grid grid-cols-[8rem_1fr_auto] items-center gap-x-4 gap-y-1 px-(--cell-pad) py-3.5 transition-colors hover:bg-(--wash) focus-visible:bg-(--wash) max-[600px]:grid-cols-[1fr_auto]"
                    >
                      <time className="text-xs text-(--secondary-ink) tabular-nums" dateTime={data.date}>
                        {formatLocalDate(data.date, lang)}
                      </time>
                      <span className="text-[0.84rem] leading-relaxed font-medium text-pretty wrap-anywhere max-[600px]:col-start-1">
                        {data.title}
                      </span>
                      <ArrowRightIcon
                        className="size-3.5 text-(--secondary-ink) group-hover/post:text-(--ink) motion-safe:transition-transform motion-safe:group-hover/post:translate-x-0.5 max-[600px]:col-start-2 max-[600px]:row-span-2 max-[600px]:row-start-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
        <LogoCloud />
        <ClosingCTA
          className="home-grid relative isolate pt-[clamp(3.25rem,5vw,5rem)] pb-[clamp(4rem,8vw,7.5rem)] text-center demo-moving:[view-transition-name:match-element] [&:lang(ko)]:wrap-anywhere [&:lang(ko)]:break-keep"
          title={t('home.cta.title')}
          description={t('home.cta.description')}
        >
          <OfficeActions href="/overview/get-started" start={t('home.cta.start')} showcaseHref={showcaseHref} />
        </ClosingCTA>
      </main>

      <footer className="mx-auto flex min-h-[4.8rem] w-(--home-width) items-center gap-[1.2rem] border-t border-(--edge) text-xs text-(--secondary-ink) max-[600px]:gap-[0.7rem] max-[600px]:text-[0.68rem] demo-moving:[view-transition-name:match-element] [&>a]:flex [&>a]:items-center [&>a]:gap-1 [&>a:hover]:text-(--accent-ink) [&>span]:mr-auto">
        <span>© {new Date().getFullYear()} DreamNum Co., Ltd.</span>
        <Link href="/overview/mcp">MCP</Link>
        <Link href="/blog/rss.xml">RSS</Link>
        <a href="https://github.com/dream-num/univer">
          GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
        </a>
      </footer>
    </div>
  )
}
