import { notFound } from 'next/navigation'
import type { Locale } from '@/i18n/routing'
import { Footer } from '@/components/footer'
import { errorLocales } from '@/i18n/error-locales'
import { getErrorPages } from '@/lib/errors/pages'
import { withLocale } from '@/lib/locale-path'
import { getErrorMessages } from '@/messages/errors'
import { ErrorList } from './error-list'

interface IProps {
  params: Promise<{ lang: Locale }>
}

export function generateStaticParams() {
  return errorLocales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: IProps) {
  const { lang } = await params
  if (!errorLocales.some((locale) => locale === lang)) notFound()
  const { title, search } = getErrorMessages(lang)
  return {
    title,
    description: search,
    alternates: { canonical: `https://docs.univer.ai${withLocale(lang, '/errors')}` },
  }
}

export default async function Page({ params }: IProps) {
  const { lang } = await params
  if (!errorLocales.some((locale) => locale === lang)) notFound()
  const { title, search } = getErrorMessages(lang)
  return (
    <>
      <main className="mx-auto min-h-[calc(100vh-6rem)] w-full max-w-4xl px-4 py-10 md:py-16">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">{title}</h1>
        <ErrorList searchLabel={search} pages={getErrorPages(lang)} />
      </main>
      <Footer />
    </>
  )
}
