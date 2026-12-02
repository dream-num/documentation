import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import type { IGuideNavigation } from '@/lib/guides/navigation'
import { DocsFeedback } from '@/components/docs-feedback'
import { DocsPageActions } from '@/components/docs-page-actions'
import { DocsPagination } from '@/components/docs-shell/pagination'
import { Link } from '@/i18n/navigation'

export async function GuidesArticle({
  title,
  description,
  githubUrl,
  markdownUrl,
  navigation,
  lang,
  children,
  url,
}: {
  title: string
  description?: string
  githubUrl: string
  markdownUrl: string
  navigation: IGuideNavigation
  lang: string
  children: ReactNode
  url: string
}) {
  const t = await getTranslations({ locale: lang as Locale })

  return (
    <article className="mx-auto max-w-[50rem] min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        {navigation.activeTrail.length > 0 ? (
          <nav
            aria-label={t('docs.breadcrumb')}
            className="flex min-w-0 items-center gap-1.5 overflow-x-auto text-xs text-muted-foreground"
          >
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-docs-accent" />
            {navigation.activeTrail.map((item, index) => (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap" key={item.id}>
                {index > 0 ? (
                  <span aria-hidden="true" className="text-muted-foreground/50">
                    /
                  </span>
                ) : null}
                {item.url && index < navigation.activeTrail.length - 1 ? (
                  <Link className="transition-colors hover:text-foreground" href={item.url}>
                    {item.name}
                  </Link>
                ) : (
                  <span className="text-foreground/85">{item.name}</span>
                )}
              </span>
            ))}
          </nav>
        ) : (
          <span />
        )}
        <div className="shrink-0">
          <DocsPageActions githubUrl={githubUrl} markdownUrl={markdownUrl} />
        </div>
      </div>
      <header className="border-b border-(--separator) pb-5">
        <h1 className="text-[28px]/9 font-semibold tracking-[-0.025em] text-foreground">{title}</h1>
        {description ? <p className="mt-2.5 max-w-2xl text-[15px]/6 text-muted-foreground">{description}</p> : null}
      </header>
      <div className="mt-7 min-w-0">{children}</div>
      <div className="mt-12 border-t border-(--separator) pt-6">
        <DocsFeedback lang={lang} url={url} />
        <DocsPagination
          previous={navigation.previous}
          next={navigation.next}
          labels={{
            next: t('common.next-page'),
            pagination: t('docs.pagination'),
            previous: t('common.previous-page'),
          }}
        />
      </div>
    </article>
  )
}
