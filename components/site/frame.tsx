import type { ReactNode } from 'react'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { ArrowUpRightIcon, ExternalLinkIcon, MenuIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { getPrimaryNavigationLinks } from '@/components/docs-shell/primary-navigation'
import { GuidesSearch } from '@/components/guides/search'
import { Logo } from '@/components/logo'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { createGuideNavigation } from '@/lib/guides/navigation'
import { guideNavigationSource } from '@/lib/guides/navigation-source'
import { messagesByLocale } from '@/messages'
import { SiteLanguageSwitcher } from './language-switcher'

interface ISiteFrameProps {
  lang: Locale
  children: ReactNode
  blog?: boolean
}

export async function SiteFrame({ lang, children, blog = false }: ISiteFrameProps) {
  const t = await getTranslations({ locale: lang })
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
  const navigation = getPrimaryNavigationLinks(guideNavigation.items, navigationLabels)
  const mobileNavigation = blog ? [...navigation, { text: t('navigation.reference'), url: '/reference' }] : navigation

  return (
    <div className="min-h-screen bg-(--paper) text-[0.8125rem] text-(--ink) home-palette [--cell-pad:1.5rem] max-[1080px]:[--cell-pad:1rem] max-[600px]:[--cell-pad:0.85rem]">
      <header className="sticky top-0 z-40 border-b border-(--edge) bg-(--paper) demo-moving:[view-transition-name:demo-header]">
        <div className="mx-auto flex h-[54px] w-(--home-width) items-center gap-4 text-[0.78rem] max-[1080px]:gap-[0.6rem] max-[600px]:h-[3.1rem] max-[600px]:gap-[0.35rem] max-[600px]:text-[0.73rem] [&_a:hover]:text-(--accent-ink)">
          <Link aria-label={t('navigation.univer-home')} href="/">
            <Logo className="h-6 w-auto max-[600px]:w-20" />
          </Link>
          <nav
            aria-label={navigationLabels.primary}
            className="ml-[clamp(0rem,5vw-3.4rem,0.8rem)] flex items-center gap-[clamp(0.85rem,5vw-2.5rem,1.35rem)] font-medium whitespace-nowrap text-(--secondary-ink) max-[1080px]:hidden"
          >
            {navigation.map(({ url, text }) => (
              <Link
                key={url}
                href={url}
                aria-current={blog && url === '/blog' ? 'page' : undefined}
                className="aria-[current=page]:font-semibold aria-[current=page]:text-(--ink)"
              >
                {text}
                {url.startsWith('https://') && <ExternalLinkIcon aria-hidden="true" className="ml-1 inline size-3" />}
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
              {mobileNavigation.map(({ url, text }) => (
                <DropdownMenuItem key={url} render={<Link href={url} />}>
                  {text}
                  {url.startsWith('https://') && <ExternalLinkIcon aria-hidden="true" className="size-3" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      {children}
      <footer className="mx-auto flex min-h-[4.8rem] w-(--home-width) items-center gap-[1.2rem] border-t border-(--edge) text-xs text-(--secondary-ink) max-[600px]:gap-[0.7rem] max-[600px]:text-[0.68rem] demo-moving:[view-transition-name:match-element] [&>a]:flex [&>a]:items-center [&>a]:gap-1 [&>a:hover]:text-(--accent-ink) [&>span]:mr-auto">
        <span>© {new Date().getFullYear()} DreamNum Co., Ltd.</span>
        <Link href="/overview/mcp">MCP</Link>
        {!blog && <Link href="/blog/rss.xml">RSS</Link>}
        <a href="https://github.com/dream-num/univer">
          GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
        </a>
      </footer>
    </div>
  )
}
