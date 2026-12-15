import { ChevronLeftIcon } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { Locale } from '@/i18n/routing'
import { Footer } from '@/components/footer'
import { getGuidesMDXComponents } from '@/components/mdx/components'
import { errorLocales } from '@/i18n/error-locales'
import { Link } from '@/i18n/navigation'
import { createDocsRelativeLink } from '@/lib/docs/links'
import catalog from '@/lib/errors/catalog.json'
import { withLocale } from '@/lib/locale-path'
import { errors } from '@/lib/source'
import { getErrorMessages } from '@/messages/errors'

interface IProps {
  params: Promise<{ lang: Locale; code: string }>
}

export function generateStaticParams() {
  return errorLocales.flatMap((lang) => catalog.map(({ code }) => ({ lang, code: String(code) })))
}

function getErrorPage(lang: Locale, code: string) {
  const entry = catalog.find((item) => String(item.code) === code)
  const page = errors.getPage([code], lang)
  if (!entry || !page) notFound()
  return { page, entry, title: `U${code} · ${page.data.title}` }
}

export async function generateMetadata({ params }: IProps) {
  const { lang, code } = await params
  const { page, title } = getErrorPage(lang, code)
  return {
    title,
    description: page.data.description,
    alternates: { canonical: `https://docs.univer.ai${withLocale(lang, page.url)}` },
  }
}

export default async function Page({ params }: IProps) {
  const { lang, code } = await params
  const { page, entry, title } = getErrorPage(lang, code)
  const { default: MDXContent } = await page.data.load()

  return (
    <>
      <main className="mx-auto min-h-[calc(100vh-6rem)] w-full max-w-3xl px-4 py-10 md:py-16">
        <Link
          href="/errors"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline focus-visible:outline-2"
        >
          <ChevronLeftIcon aria-hidden className="size-4" />
          {getErrorMessages(lang).title}
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{page.data.description}</p>
        <pre
          className="my-6 rounded-md border bg-muted/50 p-4 font-mono text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap"
          dir="ltr"
        >
          <code>{entry.message.includes('{0}') ? entry.message : `UniverErrorCode.${entry.name}`}</code>
        </pre>
        <article data-docs-body>
          <MDXContent components={getGuidesMDXComponents({ a: createDocsRelativeLink(errors, page) })} />
        </article>
      </main>
      <Footer />
    </>
  )
}
