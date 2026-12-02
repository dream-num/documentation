import type { TOCItemType } from 'fumadocs-core/toc'
import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IGuideNavItem } from '@/lib/guides/navigation'
import { DocsShell } from '@/components/docs-shell/docs-shell'
import { RootScrollLock } from '@/components/docs-shell/root-scroll-lock'
import { Footer } from '@/components/footer'
import { GuidesHeader } from './header'
import { GuidesSidebar } from './sidebar'
import { GuidesToc } from './toc'

export async function GuidesLayout({
  lang,
  items,
  children,
}: {
  lang: string
  items: IGuideNavItem[]
  children: ReactNode
}) {
  const t = await getTranslations({ locale: lang as Locale })

  return (
    <DocsShell>
      <RootScrollLock />
      <GuidesHeader items={items} lang={lang} />
      <div className="mx-auto grid w-full max-w-384 grid-cols-1 gap-8 px-4 py-8 lg:min-h-0 lg:flex-1 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-4 lg:overflow-hidden lg:px-6 lg:pt-0 lg:pb-0 xl:grid-cols-[16rem_minmax(0,1fr)_17rem]">
        <aside
          data-guide-sidebar-scroll
          aria-label={t('docs.guides-sidebar')}
          className="hidden scroll-pt-[calc(var(--nav-section-top,0rem)+2.5rem)] scroll-pb-4 border-r border-(--separator) bg-sidebar mask-b-from-[calc(100%-1rem)] has-[[data-guide-sidebar-switcher]]:[--nav-section-top:3.5rem] lg:-ml-6 lg:block lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-3 lg:pb-5 lg:pl-2"
        >
          <GuidesSidebar
            className="pt-3.5"
            items={items}
            label={t('docs.guides-navigation')}
            labels={{
              guides: t('search.scope.guides'),
              products: t('navigation.products'),
            }}
          />
        </aside>
        {children}
      </div>
    </DocsShell>
  )
}

export async function GuidesPageLayout({
  lang,
  toc,
  children,
  tocFooter,
}: {
  lang: string
  toc?: TOCItemType[]
  children: ReactNode
  tocFooter?: ReactNode
}) {
  const t = await getTranslations({ locale: lang as Locale })

  return (
    <>
      <main
        className="min-w-0 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:pt-7 lg:pb-8"
        data-doc-scroll-container
      >
        {children}
        <Footer className="mx-auto max-w-[50rem]" variant="content" />
      </main>
      <aside
        aria-label={t('docs.toc-panel')}
        className="hidden xl:block xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain xl:pt-7 xl:pb-8 xl:pl-4"
      >
        <GuidesToc items={toc} lang={lang} />
        {tocFooter ? <div className="mt-6">{tocFooter}</div> : null}
      </aside>
    </>
  )
}
