import type { ReactNode } from 'react'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { SiteFrame } from '@/components/site/frame'
import { routing } from '@/i18n/routing'

interface IProps {
  params: Promise<{ lang: string }>
  children: ReactNode
}

export default async function Layout({ params, children }: IProps) {
  const { lang } = await params
  if (!hasLocale(routing.locales, lang)) notFound()

  return <SiteFrame lang={lang}>{children}</SiteFrame>
}
