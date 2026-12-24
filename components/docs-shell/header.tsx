import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IDocsNavItem } from '@/lib/docs/navigation'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { SiteHeader } from '@/components/site/header'
import { DocsMobileNav } from './mobile-nav'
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

  return (
    <SiteHeader
      lang={lang}
      guideItems={guideItems}
      searchScope={searchScope}
      sidebar={
        <DocsMobileNav
          navigationLabel={t('docs.sidebar-navigation', { title })}
          openLabel={t('docs.open-navigation', { title })}
          headerExtra={searchScope === 'reference' ? <SidebarVersionSwitcher /> : null}
          items={items}
          title={title}
        />
      }
    />
  )
}
