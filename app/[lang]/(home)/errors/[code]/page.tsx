import { highlight } from 'fumadocs-core/highlight'
import { ArrowLeftIcon, ArrowUpRightIcon, CheckIcon, XIcon } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { Locale } from '@/i18n/routing'
import { AgentDocsLinks } from '@/components/agent-docs-links'
import { FrameBox } from '@/components/home/frame-box'
import { Link } from '@/i18n/navigation'
import { catalog } from '@/lib/errors/catalog'
import { guides } from '@/lib/errors/guides'
import { errorLanguage, errorLocales, getErrorLabels } from '@/lib/errors/labels'
import { codes, knownCode } from '@/lib/errors/lookup'
import { getErrorSections } from '@/lib/errors/sections'

interface IProps {
  params: Promise<{ lang: Locale; code: string }>
}

export function generateStaticParams() {
  return errorLocales.flatMap((lang) => codes.map((code) => ({ lang, code })))
}

export async function generateMetadata({ params }: IProps) {
  const { lang, code } = await params
  const labels = getErrorLabels(lang)
  if (!knownCode(code)) return { title: labels.unknown, robots: { index: false } }
  const guide = guides[code][errorLanguage(lang)]
  return { title: `${code} · ${guide.title}`, description: guide.why }
}

export default async function Page({ params }: IProps) {
  const { lang, code } = await params
  if (!/^U\d{5}$/.test(code)) notFound()
  const labels = getErrorLabels(lang)
  const back = (
    <Link href="/errors" className="inline-flex items-center gap-2 text-(--secondary-ink) hover:text-(--ink)">
      <ArrowLeftIcon size={15} aria-hidden="true" />
      {labels.back}
    </Link>
  )
  if (!knownCode(code)) {
    return (
      <main className="home-grid relative isolate mx-auto min-h-[65vh] w-(--home-width) py-24 text-center">
        <code className="font-mono text-(--secondary-ink)">{code}</code>
        <h1 className="my-4 text-3xl font-[550] tracking-tight">{labels.unknown}</h1>
        <p className="mb-6 text-sm text-(--secondary-ink)">{labels.check}</p>
        {back}
      </main>
    )
  }

  const { action, member, owner } = catalog[code]
  const example = guides[code]
  const guide = example[errorLanguage(lang)]
  const behavior = action === 'fail' ? 'Fail' : 'Report'
  const sections = getErrorSections(lang, code)
  return (
    <main className="mx-auto w-(--home-width) pt-9 pb-16 max-sm:pt-6">
      <AgentDocsLinks collection="errors" lang={lang} pageUrl={`/errors/${code}`} />
      {back}
      <FrameBox className="mt-6">
        <header className="home-grid relative isolate border-b border-(--edge) px-[clamp(1.25rem,4vw,3rem)] py-[clamp(1.75rem,4vw,3.4rem)]">
          <div className="flex flex-wrap items-center gap-3">
            <code className="font-mono text-base font-medium">{code}</code>
            <span className="home-leader max-w-12" aria-hidden="true" />
            <span className={action === 'fail' ? 'text-[#b03226] dark:text-[#ff9186]' : 'text-(--violet-ink)'}>
              <code className="font-mono font-medium">{behavior}</code> · {labels[action]}
            </span>
          </div>
          <h1 className="mt-5 mb-4 text-[clamp(1.85rem,3.4vw,2.85rem)] leading-tight font-[530] tracking-[-0.04em] text-balance wrap-anywhere">
            {guide.title}
          </h1>
          <code className="font-mono text-[0.82rem] wrap-anywhere text-(--secondary-ink)">
            UniverError.{behavior}.<wbr />
            {member}
          </code>
        </header>
        <div className="grid min-[820px]:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="space-y-7 px-[clamp(1.25rem,4vw,3rem)] py-8">
            {sections.map(({ id, heading, text }) => (
              <section key={id} id={id}>
                <h2 className="text-[1.12rem] font-[590] tracking-tight">{heading}</h2>
                <p className="mt-2 text-[0.94rem] leading-[1.85] text-pretty wrap-anywhere text-(--secondary-ink)">
                  {text}
                </p>
              </section>
            ))}
          </div>
          <dl className="space-y-5 border-(--edge) p-8 text-sm max-[820px]:border-t max-[820px]:px-5 min-[820px]:border-l [&_dd]:mt-1 [&_dt]:text-xs [&_dt]:text-(--secondary-ink)">
            <div>
              <dt>npm</dt>
              <dd className="font-mono text-[0.82rem] wrap-anywhere">{owner}</dd>
            </div>
            <div>
              <dt>{labels.api}</dt>
              <dd className="font-mono text-[0.82rem] wrap-anywhere">
                {code === 'U11001' ? (
                  <Link
                    className="inline-flex items-center gap-1 underline underline-offset-4"
                    href="/reference/facade/worksheet#getrange"
                  >
                    {example.api}
                    <ArrowUpRightIcon size={14} aria-hidden="true" />
                  </Link>
                ) : (
                  example.api
                )}
              </dd>
            </div>
            <div>
              <dt>{labels.version}</dt>
              <dd>{labels.preview}</dd>
            </div>
          </dl>
        </div>
        {'checks' in example ? (
          <section id="checks" className="home-section border-t border-(--edge) px-(--cell-pad) py-7">
            <h2 className="mb-4 font-[570]">{labels.checks}</h2>
            <ol className="grid list-decimal gap-3 pl-5 text-sm leading-6 text-(--secondary-ink) marker:font-mono marker:text-(--violet-ink)">
              {example.checks[errorLanguage(lang)].map((step) => (
                <li key={step} className="pl-2 wrap-anywhere">
                  {step}
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <div className="home-section grid border-t border-(--edge) min-[820px]:grid-cols-2">
            {(['before', 'after'] as const).map(async (key) => (
              <section
                key={key}
                id={key}
                className="min-w-0 border-(--edge) px-(--cell-pad) py-6 max-[820px]:last:border-t min-[820px]:last:border-l"
              >
                <h2 className="flex items-center gap-2 text-sm font-[570]">
                  {key === 'before' ? (
                    <XIcon size={16} aria-hidden="true" className="text-[#b03226] dark:text-[#ff9186]" />
                  ) : (
                    <CheckIcon size={16} aria-hidden="true" className="text-(--green-ink)" />
                  )}
                  {labels[key]}
                </h2>
                <pre className="mt-4 min-h-24 rounded-lg bg-(--wash) p-4 font-mono text-[0.8rem] leading-6 wrap-anywhere whitespace-pre-wrap [&_span]:text-[color-mix(in_srgb,var(--shiki-light)_92%,black)] dark:[&_span]:text-(--shiki-dark)">
                  {await highlight(example[key], {
                    lang: 'language' in example ? example.language : 'tsx',
                    components: { pre: ({ children }) => children },
                  })}
                </pre>
              </section>
            ))}
          </div>
        )}
      </FrameBox>
    </main>
  )
}
