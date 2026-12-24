import { CornerUpLeftIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { Locale } from '@/i18n/routing'
import { AgentDocsLinks } from '@/components/agent-docs-links'
import { DocsToc } from '@/components/docs-shell/toc'
import { getGuidesMDXComponents } from '@/components/mdx/components'
import { Link } from '@/i18n/navigation'
import { formatLocalDate } from '@/lib/dayjs'
import { createDocsRelativeLink } from '@/lib/docs/links'
import { getContentLocale, stripLocalePrefix, withLocale } from '@/lib/locale-path'
import { blog, getActiveBlogPage, getActiveBlogParams } from '@/lib/source'

interface IProps {
  params: Promise<{
    slug: string
    lang: Locale
  }>
}

const BLOG_ORIGIN = 'https://docs.univer.ai'

export function generateStaticParams(): { slug: string }[] {
  return getActiveBlogParams().map((page) => ({
    slug: page.slug[0],
  }))
}

export async function generateMetadata({ params }: IProps) {
  const { slug, lang } = await params
  const page = getActiveBlogPage([slug], lang)
  if (!page) {
    notFound()
  }

  const contentLocale = getContentLocale(page.path)
  const pageUrl = `${BLOG_ORIGIN}${withLocale(contentLocale, stripLocalePrefix(page.url))}`

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: pageUrl,
      languages: Object.fromEntries(
        blog.getLanguages().flatMap(({ language }) => {
          const translation = getActiveBlogPage([slug], language)
          return translation && getContentLocale(translation.path) === language
            ? [[language, `${BLOG_ORIGIN}${withLocale(language, stripLocalePrefix(translation.url))}`]]
            : []
        }),
      ),
    },
    openGraph: {
      type: 'article',
      title: page.data.title,
      description: page.data.description,
      url: pageUrl,
      publishedTime: page.data.date,
      authors: [page.data.author],
    },
  }
}

export default async function Page({ params }: IProps) {
  const { slug, lang } = await params
  const t = await getTranslations({ locale: lang })
  const page = getActiveBlogPage([slug], lang)
  if (!page) {
    notFound()
  }

  const { default: MDXContent, toc } = await page.data.load()
  const BlogLink = createDocsRelativeLink(blog, page)
  const contentLocale = getContentLocale(page.path)
  const pageUrl = `${BLOG_ORIGIN}${withLocale(contentLocale, stripLocalePrefix(page.url))}`
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: page.data.title,
    description: page.data.description,
    datePublished: page.data.date,
    inLanguage: contentLocale,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    author: {
      '@type': page.data.author === 'Univer Engineering Team' ? 'Organization' : 'Person',
      name: page.data.author,
    },
    publisher: { '@type': 'Organization', name: 'Univer', url: 'https://univer.ai' },
  }

  return (
    <>
      <AgentDocsLinks collection="blog" lang={lang} pageUrl={page.url} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <article className="[--foreground:var(--ink)] [--muted-foreground:var(--secondary-ink)] [--separator:var(--edge)]">
        <header className="home-section border border-(--edge) px-(--cell-pad) py-4 max-[600px]:py-3">
          <h1
            lang={contentLocale}
            className="text-2xl leading-8 font-semibold tracking-[-0.03em] text-pretty wrap-anywhere max-[600px]:text-[1.3rem]"
          >
            {page.data.title}
          </h1>
        </header>
        <div className="home-section grid border-x border-b border-(--edge) md:grid-cols-[minmax(0,1fr)_clamp(14rem,25vw,17.5rem)]">
          <div className="min-w-0 border-(--edge) max-md:border-b md:col-start-2 md:row-start-1 md:border-l">
            <aside className="wrap-anywhere [--docs-accent-soft:var(--tint)] [--docs-accent:var(--ink)] md:sticky md:top-14 md:max-h-[calc(100dvh-3.5rem)] md:overflow-y-auto md:overscroll-contain">
              <Link
                href="/blog"
                className="flex min-h-11 w-full items-center justify-center gap-1.5 border-b border-(--edge) bg-(--wash) text-[0.8rem] font-medium text-(--ink) transition-colors hover:bg-(--tint) focus-visible:outline-2 focus-visible:-outline-offset-2"
              >
                <CornerUpLeftIcon aria-hidden="true" className="size-3.5" />
                {t('blog.back')}
              </Link>
              <dl className="space-y-4 px-(--cell-pad) py-6 text-[0.8rem] font-medium max-md:space-y-1 max-md:py-4 [&_dt]:mb-1 [&_dt]:text-xs [&_dt]:font-normal [&_dt]:text-(--secondary-ink) max-md:[&_dt]:sr-only">
                <div>
                  <dt>{t('blog.author')}</dt>
                  <dd>{page.data.author}</dd>
                </div>
                <div>
                  <dt>{t('blog.date')}</dt>
                  <dd>
                    <time
                      dateTime={page.data.date}
                      className="tabular-nums max-md:text-xs max-md:font-normal max-md:text-(--secondary-ink)"
                    >
                      {formatLocalDate(page.data.date, lang)}
                    </time>
                  </dd>
                </div>
              </dl>
              {toc.length > 0 && (
                <div className="border-t border-(--edge) px-(--cell-pad) md:py-5">
                  <DocsToc compact items={[...toc]} lang={lang} />
                </div>
              )}
            </aside>
          </div>
          <div
            lang={contentLocale}
            className="min-w-0 px-(--cell-pad) py-7 wrap-anywhere max-md:py-5 md:col-start-1 md:row-start-1"
          >
            {page.data.description && (
              <p className="mb-5 border-b border-(--edge) pb-5 text-sm leading-[1.8] text-pretty text-(--secondary-ink)">
                {page.data.description}
              </p>
            )}
            <div
              data-docs-body
              className="leading-[1.8] [&_h2]:text-[1.18rem] [&_h3]:text-base [&_td]:min-w-32 [&>:first-child]:mt-0 [&>:last-child]:mb-0"
            >
              <MDXContent components={getGuidesMDXComponents({ a: BlogLink })} />
            </div>
          </div>
        </div>
      </article>
    </>
  )
}
