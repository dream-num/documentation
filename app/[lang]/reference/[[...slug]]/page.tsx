import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { AgentDocsLinks } from '@/components/agent-docs-links'
import { DocsArticle } from '@/components/docs-shell/article'
import { DocsShellPageLayout } from '@/components/docs-shell/layout'
import { Callout } from '@/components/mdx/callout'
import { getGuidesMDXComponents } from '@/components/mdx/components'
import { ReferenceMemberIndex } from '@/components/reference/member-index'
import { SponsorCard } from '@/components/sponsor-card'
import { normalizeLocale } from '@/i18n/locale-config'
import { getAgentDocsSourceUrl, getAgentMarkdownPath } from '@/lib/agent-docs/links'
import { createDocsRelativeLink } from '@/lib/docs/links'
import { createDocsNavigation } from '@/lib/docs/navigation'
import { withLocale } from '@/lib/locale-path'
import { reference } from '@/lib/source'

interface IProps {
  params: Promise<{
    slug?: string[]
    lang: string
  }>
}

const DOCS_ORIGIN = 'https://docs.univer.ai'

// Feedback records visits during server rendering, rather than static generation.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: IProps) {
  const { slug, lang } = await params
  const page = reference.getPage(slug, lang)
  if (!page) {
    notFound()
  }

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: `${DOCS_ORIGIN}${withLocale(lang, page.url)}` },
  }
}

export default async function Page({ params }: IProps) {
  const { slug, lang } = await params
  const page = reference.getPage(slug, lang)
  if (!page) {
    notFound()
  }

  const t = await getTranslations({ locale: normalizeLocale(lang), namespace: 'docs' })
  const { default: MDXContent, toc, structuredData } = await page.data.load()
  const navigation = createDocsNavigation(reference.pageTree[lang], page.url)
  const ReferenceLink = createDocsRelativeLink(reference, page)
  const isPackageEnums = slug?.[0] === 'enums' && slug[1] === 'packages'
  const hasMemberIndex = slug?.[0] === 'facade' || isPackageEnums
  const memberPattern = isPackageEnums ? /^[A-Z]\w+$/ : /^[A-Z]\w+\.\w+$/
  const members = structuredData.headings
    .map((item) => ({ title: item.content.replaceAll('`', ''), url: `#${item.id}` }))
    .filter((item) => memberPattern.test(item.title))
  const pageToc = hasMemberIndex && toc.length > 25 ? toc.filter((item) => item.depth === 2) : toc

  return (
    <DocsShellPageLayout lang={lang} toc={[...pageToc]} tocFooter={<SponsorCard />}>
      <AgentDocsLinks collection="reference" lang={lang} pageUrl={page.url} />
      <DocsArticle
        description={page.data.description}
        githubUrl={getAgentDocsSourceUrl('reference', page.path)}
        lang={lang}
        markdownUrl={getAgentMarkdownPath(lang, page.url)}
        navigation={navigation}
        title={page.data.title}
        url={page.url}
      >
        <div
          data-docs-body="reference"
          className="[&_td:first-child_code]:break-normal [&_td:first-child_code]:whitespace-nowrap"
        >
          {lang !== 'en-US' && !page.data.info.path.endsWith(`.${lang}.mdx`) && (
            <Callout>{t('reference-language-notice')}</Callout>
          )}
          {hasMemberIndex && members.length > 0 && <ReferenceMemberIndex key={page.url} items={members} />}
          <MDXContent
            components={getGuidesMDXComponents({
              a: ReferenceLink,
            })}
          />
        </div>
      </DocsArticle>
    </DocsShellPageLayout>
  )
}
