import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { SiteHeader } from '@/components/site/header'
import { GuidesMobileNav } from './mobile-nav'

export async function GuidesHeader({ lang, items }: { lang: string; items: IGuideNavItem[] }) {
  const t = await getTranslations({ locale: lang as Locale })

  return (
    <SiteHeader
      lang={lang}
      guideItems={items}
      sidebar={
        <GuidesMobileNav
          labels={{
            guides: t('search.scope.guides'),
            products: t('navigation.products'),
          }}
          navigationLabel={t('docs.guides-navigation')}
          openLabel={t('docs.open-guides-navigation')}
          items={items}
        />
      }
    />
  )
}
