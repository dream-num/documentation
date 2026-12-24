import { ArrowRightIcon, RssIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { stripLocalePrefix, withLocale } from '@/lib/locale-path'
import { getActiveBlogPages } from '@/lib/source'

interface IProps {
  params: Promise<{ lang: Locale }>
}

export async function generateMetadata({ params }: IProps) {
  const { lang } = await params
  const t = await getTranslations({ locale: lang })

  return {
    title: t('blog.title'),
    description: t('blog.slogan'),
  }
}

export default async function Page({ params }: IProps) {
  const { lang } = await params
  const t = await getTranslations({ locale: lang })
  const posts = getActiveBlogPages(lang).toSorted((a, b) => b.data.date.localeCompare(a.data.date))
  const postsByYear = Map.groupBy(posts, ({ data }) => data.date.slice(0, 4))
  const monthDay = new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric', timeZone: 'UTC' })

  return (
    <>
      <header className="home-section flex min-h-[4.1rem] items-center gap-4 border border-(--edge) px-(--cell-pad) py-3 max-[600px]:min-h-[3.45rem]">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] max-[600px]:text-[1.3rem]">{t('blog.title')}</h1>
        <span aria-hidden="true" className="home-leader" />
        <a
          className="inline-flex min-h-9 items-center gap-2 text-[0.8rem] text-(--secondary-ink) hover:text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2"
          href={withLocale(lang, '/blog/rss.xml')}
          target="_blank"
          rel="nofollow noreferrer"
        >
          <RssIcon aria-hidden="true" className="size-3.5" />
          {t('blog.rss')}
        </a>
      </header>
      <div className="border-x border-(--edge)">
        {[...postsByYear].map(([year, entries]) => (
          <section
            key={year}
            aria-labelledby={`year-${year}`}
            className="home-section grid border-b border-(--edge) min-[760px]:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <h2 id={`year-${year}`} className="border-(--edge) max-[760px]:border-b min-[760px]:border-r">
              <span className="sticky top-14 flex items-center gap-4 px-(--cell-pad) py-4 text-[1.125rem] leading-6 font-[620] tracking-[-0.035em] tabular-nums max-[760px]:py-3 max-[760px]:text-base">
                {year}
                <span aria-hidden="true" className="home-leader min-[760px]:hidden" />
              </span>
            </h2>
            <ol className="divide-y divide-(--edge)">
              {entries.map(({ data, url }) => (
                <li key={url}>
                  <Link
                    href={stripLocalePrefix(url)}
                    className="group/post grid grid-cols-[5rem_minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-1.5 px-(--cell-pad) py-4 text-xs text-(--secondary-ink) transition-colors hover:bg-(--wash) focus-visible:bg-(--wash) focus-visible:outline-2 focus-visible:-outline-offset-2 max-[760px]:grid-cols-[auto_minmax(0,1fr)_auto] max-[760px]:gap-x-3"
                  >
                    <time className="tabular-nums" dateTime={data.date}>
                      {monthDay.format(new Date(data.date))}
                    </time>
                    <h3 className="text-sm leading-relaxed font-medium tracking-[-0.015em] text-pretty wrap-anywhere text-(--ink) max-[760px]:col-span-2 max-[760px]:row-start-1">
                      {data.title}
                    </h3>
                    <span className="max-w-52 wrap-anywhere max-[760px]:border-l max-[760px]:border-(--edge) max-[760px]:pl-3">
                      {data.author}
                    </span>
                    <ArrowRightIcon
                      aria-hidden="true"
                      className="size-4 group-hover/post:text-(--ink) motion-safe:transition-transform motion-safe:group-hover/post:translate-x-0.5 motion-safe:group-focus-visible/post:translate-x-0.5 max-[760px]:col-start-3 max-[760px]:row-span-2 max-[760px]:row-start-1"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  )
}
