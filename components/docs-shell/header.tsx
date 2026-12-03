import { SiGithub } from '@icons-pack/react-simple-icons'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IDocsNavItem } from '@/lib/docs/navigation'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { Logo } from '@/components/logo'
import { SiteLanguageSwitcher } from '@/components/site/language-switcher'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { messagesByLocale } from '@/messages'
import { GuidesSearch } from '../guides/search'
import { DocsMobileNav } from './mobile-nav'
import { PrimaryNavigation } from './primary-navigation'
import { SidebarVersionSwitcher } from './sidebar-version-switcher'

export async function DocsHeader({
  lang,
  guideItems,
  items,
  title,
  searchScope,
}: {
  lang: string
  guideItems: IGuideNavItem[]
  items: IDocsNavItem[]
  title: string
  searchScope: 'reference' | 'all'
}) {
  const t = await getTranslations({ locale: lang as Locale })
  const navigationLabels = {
    blog: t('navigation.blog'),
    overview: t('navigation.overview'),
    primary: t('navigation.primary-navigation'),
    showcase: t('navigation.showcase'),
    tools: t('navigation.tools'),
  }
  const locales = routing.locales.map((locale) => ({
    displayName: messagesByLocale[locale].common['display-name'],
    locale,
  }))

  return (
    <header className="sticky top-0 z-40 border-b border-(--separator) bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/80 lg:shrink-0">
      <div className="mx-auto flex h-12 max-w-384 items-center gap-2 px-4 lg:px-6">
        <DocsMobileNav
          navigationLabel={t('docs.sidebar-navigation', { title })}
          openLabel={t('docs.open-navigation', { title })}
          headerExtra={searchScope === 'reference' ? <SidebarVersionSwitcher /> : null}
          items={items}
          title={title}
        />
        <Link aria-label={t('navigation.univer-home')} className="flex shrink-0 items-center pr-1.5 sm:pr-2" href="/">
          <Logo className="h-8 w-auto" />
        </Link>
        <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-(--separator) sm:block" />
        <PrimaryNavigation items={guideItems} labels={navigationLabels} />
        <div className="min-w-0 flex-1" />
        <div className="flex items-center gap-1">
          <GuidesSearch lang={lang} defaultScope={searchScope} />
          <a
            href="https://github.com/dream-num/univer"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="hidden size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
          >
            <SiGithub aria-hidden="true" className="size-4" />
          </a>
          <SiteLanguageSwitcher
            currentLabel={t('navigation.current-locale')}
            label={t('common.choose-language')}
            lang={lang}
            locales={locales}
          />
          <ThemeSwitcher label={t('common.choose-theme')} />
        </div>
      </div>
      <PrimaryNavigation items={guideItems} labels={navigationLabels} mobile />
    </header>
  )
}
