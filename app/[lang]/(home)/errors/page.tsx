import type { Locale } from '@/i18n/routing'
import type { DiagnosticCode } from '@/lib/errors/lookup'
import { AgentDocsLinks } from '@/components/agent-docs-links'
import { HeroCircuit } from '@/components/home/hero-circuit'
import { guides } from '@/lib/errors/guides'
import { errorLanguage, errorLocales, getErrorLabels } from '@/lib/errors/labels'
import { codes } from '@/lib/errors/lookup'
import { Lookup } from './lookup'

interface IProps {
  params: Promise<{ lang: Locale }>
}

export function generateStaticParams() {
  return errorLocales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: IProps) {
  const { lang } = await params
  const labels = getErrorLabels(lang)
  return { title: labels.title, description: labels.placeholder }
}

export default async function Page({ params }: IProps) {
  const { lang } = await params
  const labels = getErrorLabels(lang)

  return (
    <main className="pb-14 [--hub-offset:32px] [--hub-size:48px] max-[1024px]:[--hub-offset:24px] max-[1024px]:[--hub-size:38px]">
      <AgentDocsLinks collection="errors" lang={lang} pageUrl="/errors" />
      <Lookup
        titles={
          Object.fromEntries(codes.map((code) => [code, guides[code][errorLanguage(lang)].title])) as Record<
            DiagnosticCode,
            string
          >
        }
      >
        <HeroCircuit />
        <h1 className="mb-7 text-[clamp(2.35rem,3.7vw,3.2rem)] leading-[1.16] font-[530] tracking-[-0.04em] text-balance max-[600px]:mb-5 max-[600px]:text-[clamp(1.7rem,8.5vw,2.35rem)]">
          {labels.title}
        </h1>
      </Lookup>
    </main>
  )
}
