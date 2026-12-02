import type { TOCItemType } from 'fumadocs-core/toc'
import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IDocsNavigation } from '@/lib/docs/navigation'
import { Footer } from '@/components/footer'
import { createGuideNavigation } from '@/lib/guides/navigation'
import { guideNavigationSource } from '@/lib/guides/navigation-source'
import { DocsShell } from './docs-shell'
import { DocsHeader } from './header'
import { RootScrollLock } from './root-scroll-lock'
import { DocsSidebar } from './sidebar'
import { SidebarVersionSwitcher } from './sidebar-version-switcher'
import { DocsToc } from './toc'

export async function DocsShellLayout({
  lang,
  navigation,
  title,
  children,
  searchScope,
}: {
  lang: string
  navigation: IDocsNavigation
  title: string
  children: ReactNode
  searchScope: 'reference' | 'all'
}) {
  const t = await getTranslations({ locale: lang as Locale })
  const guideNavigation = createGuideNavigation(guideNavigationSource.pageTree[lang], '')

  return (
    <DocsShell>
      <RootScrollLock />
      <DocsHeader
        guideItems={guideNavigation.items}
        items={navigation.items}
        lang={lang}
        searchScope={searchScope}
        title={title}
      />
      <div className="mx-auto grid w-full max-w-384 grid-cols-1 gap-8 px-4 py-8 lg:min-h-0 lg:flex-1 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-4 lg:overflow-hidden lg:px-6 lg:pt-0 lg:pb-0 xl:grid-cols-[16rem_minmax(0,1fr)_17rem]">
        <aside
          data-doc-sidebar-scroll
          aria-label={t('docs.sidebar', { title })}
          className="hidden scroll-pt-11 scroll-pb-4 border-r border-(--separator) bg-sidebar lg:-ml-6 lg:block lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-3 lg:pb-5 lg:pl-2"
        >
          <div className="pt-3.5">
            {searchScope === 'reference' ? (
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-(--separator) px-2 pb-2.5">
                <span className="truncate text-xs font-semibold text-foreground">{title}</span>
                <SidebarVersionSwitcher compact />
              </div>
            ) : null}
            <DocsSidebar items={navigation.items} label={t('docs.sidebar-navigation', { title })} />
          </div>
        </aside>
        {children}
      </div>
    </DocsShell>
  )
}

export async function DocsShellPageLayout({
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
        <DocsToc items={toc} lang={lang} />
        {tocFooter ? <div className="mt-6">{tocFooter}</div> : null}
      </aside>
    </>
  )
}
