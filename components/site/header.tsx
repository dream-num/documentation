import type { ReactNode } from 'react'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { GuidesSearch } from '@/components/guides/search'
import { Logo } from '@/components/logo'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { Separator } from '@/components/ui/separator'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { clsx } from '@/lib/clsx'
import { createGuideNavigation, getGuideSdkItems } from '@/lib/guides/navigation'
import { guideNavigationSource } from '@/lib/guides/navigation-source'
import { messagesByLocale } from '@/messages'
import { SiteLanguageSwitcher } from './language-switcher'
import { PrimaryNavigation } from './primary-navigation'

interface ISiteHeaderProps {
  guideItems?: IGuideNavItem[]
  lang: string
  searchScope?: 'reference' | 'all'
  sidebar?: ReactNode
}

export async function SiteHeader({ guideItems, lang, searchScope = 'all', sidebar }: ISiteHeaderProps) {
  const t = await getTranslations({ locale: lang as Locale })
  const locales = routing.locales.map((locale) => ({
    displayName: messagesByLocale[locale].common['display-name'],
    locale,
  }))
  const sections = guideItems ?? createGuideNavigation(guideNavigationSource.pageTree[lang], '').items
  const sdks = getGuideSdkItems(sections).map(({ id, name }) => ({ href: `/${id}`, label: name }))

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-(--edge) bg-(--paper) text-(--ink) home-palette demo-moving:[view-transition-name:demo-header]">
      <div
        className={clsx(
          'mx-auto flex h-12 items-center gap-1 px-3 sm:gap-2 sm:px-5 lg:gap-3 lg:px-6',
          sidebar ? 'max-w-384' : 'max-w-300',
        )}
      >
        {sidebar}
        <Link
          aria-label={t('navigation.univer-home')}
          className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
          href="/"
        >
          <Logo className="h-auto w-20 sm:w-24" />
        </Link>
        <Separator
          orientation="vertical"
          className="mx-0.5 hidden h-4 data-[orientation=vertical]:self-center min-[72rem]:block"
        />
        <PrimaryNavigation sdks={sdks} />
        <div className="@container/actions ml-auto flex min-w-0 flex-1 items-center justify-end sm:gap-0.5">
          <GuidesSearch
            lang={lang}
            defaultScope={searchScope}
            triggerLabel={searchScope === 'reference' ? t('search.label') : t('home.search')}
            triggerClassName="size-8 shrink-0 cursor-pointer gap-2 text-xs font-normal text-(--secondary-ink) shadow-none hover:text-(--ink) @min-[17rem]/actions:mr-1 @min-[17rem]/actions:w-[min(12.5rem,100cqw-6.75rem)] @min-[17rem]/actions:justify-start @min-[17rem]/actions:border @min-[17rem]/actions:border-(--edge) @min-[17rem]/actions:bg-(--wash) @min-[17rem]/actions:hover:border-(--drawing)/50 @min-[17rem]/actions:has-[>svg]:px-2 @min-[17rem]/actions:[&>span]:not-sr-only @min-[17rem]/actions:[&>kbd]:block @max-[17rem]/actions:[&>span]:sr-only! @max-[17rem]/actions:[&>kbd]:hidden! [&>kbd]:border-(--edge) [&>kbd]:bg-(--paper)"
          />
          <a
            href="https://github.com/dream-num/univer"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring max-[360px]:hidden"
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
    </header>
  )
}
