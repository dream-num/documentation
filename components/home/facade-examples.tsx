import { highlight } from 'fumadocs-core/highlight'
import {
  ArrowRightIcon,
  FileJsonIcon,
  FunctionSquareIcon,
  MenuIcon,
  PuzzleIcon,
  SigmaIcon,
  SunMoonIcon,
  TypeIcon,
} from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { CopyCodeButton } from '@/components/mdx/copy-code-button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Link } from '@/i18n/navigation'

const samples = [
  {
    id: 'formula',
    icon: SigmaIcon,
    method: 'FRange.setFormula',
    href: '/reference/facade/range#setformula',
    code: `const sheet = univerAPI.getActiveWorkbook()?.getActiveSheet()
if (!sheet) throw new Error('Open a workbook first')
sheet.getRange('A2:B2').setValues([[120, 80]])
sheet.getRange('C2').setFormula('=SUM(A2:B2)')`,
  },
  {
    id: 'paragraph',
    icon: TypeIcon,
    method: 'FDocument.appendParagraph',
    href: '/reference/facade/document#appendparagraph',
    code: `const doc = univerAPI.getActiveDocument()
if (!doc) throw new Error('Open a document first')
const title = doc.appendParagraph('Workshop agenda')
title.setStyle({ textStyle: { fs: 18 } })`,
  },
  {
    id: 'snapshot',
    icon: FileJsonIcon,
    method: 'FWorkbook.save',
    href: '/reference/facade/workbook#save',
    code: `const workbook = univerAPI.getActiveWorkbook()
if (!workbook) throw new Error('Open a workbook first')
const snapshot = workbook.save()
const json = JSON.stringify(snapshot, null, 2)`,
  },
  {
    id: 'theme',
    icon: SunMoonIcon,
    method: 'FUniver.toggleDarkMode',
    href: '/reference/facade/univer#toggledarkmode',
    code: `function switchTheme() {
  univerAPI.toggleDarkMode(!univerAPI.isDarkMode())
}
switchTheme()`,
  },
  {
    id: 'menu',
    icon: MenuIcon,
    method: 'FUniver.createMenu',
    href: '/reference/facade/univer#createmenu',
    code: `univerAPI.createMenu({
  id: 'project.select-data',
  title: 'Select project data',
  action: () => {
    univerAPI.getActiveWorkbook()?.getActiveSheet().getRange('A4:D7').activate()
  },
}).appendTo('ribbon.start.others')`,
  },
  {
    id: 'customFunction',
    icon: FunctionSquareIcon,
    method: 'FFormula.registerFunction',
    href: '/reference/facade/formula#registerfunction',
    code: `const formula = univerAPI.getFormula()
formula.registerFunction('NETPRICE', (price, discount) => {
  return Number(price) * (1 - Number(discount))
}, 'Apply a discount to the unit price')`,
  },
  {
    id: 'plugin',
    icon: PuzzleIcon,
    method: 'UniverSheetsFilterPlugin',
    href: '/reference/packages/plugins/univerjs/sheets-filter',
    code: `import { UniverSheetsFilterPlugin } from '@univerjs/sheets-filter'

univer.registerPlugin(UniverSheetsFilterPlugin, {})`,
  },
] as const

export async function FacadeExamples({ lang }: { lang: Locale }) {
  const t = await getTranslations({ locale: lang, namespace: 'home' })

  return (
    <Tabs defaultValue="formula" className="gap-0 demo-moving:[view-transition-name:match-element]">
      <TabsList
        aria-labelledby="facade-title"
        className="h-auto w-full flex-wrap justify-start gap-x-5 rounded-none border-b border-(--edge) bg-transparent px-(--cell-pad) py-0 max-[940px]:grid max-[940px]:grid-cols-3 max-[940px]:gap-x-2 max-[690px]:grid-cols-2"
      >
        {samples.map(({ id, icon: Icon }) => (
          <TabsTrigger
            key={id}
            value={id}
            className="relative h-auto min-h-10 flex-none cursor-pointer justify-start gap-1.5 rounded-none border-0 p-0 text-[0.79rem] font-medium whitespace-normal text-(--secondary-ink) after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 hover:text-(--ink) data-active:bg-transparent data-active:text-(--accent-ink) data-active:shadow-none data-active:after:bg-(--drawing) max-[800px]:pr-1 max-[800px]:text-left max-[800px]:text-xs max-[370px]:wrap-anywhere dark:text-(--secondary-ink) dark:data-active:bg-transparent dark:data-active:text-(--accent-ink)"
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {t(id)}
          </TabsTrigger>
        ))}
      </TabsList>
      {await Promise.all(
        samples.map(async ({ id, method, href, code }) => (
          <TabsContent key={id} value={id}>
            <div className="relative bg-(--wash) py-4 pr-12 pl-(--cell-pad) max-[600px]:pr-10">
              <pre
                aria-label={method}
                tabIndex={0}
                className="scrollbar-thin overflow-x-auto font-mono text-[0.78rem]/5 saturate-50 max-[600px]:text-[0.72rem] max-[600px]:whitespace-pre-wrap max-[600px]:[&_.line>span]:inline-block max-[600px]:[&_.line>span]:whitespace-pre [&_span]:text-[color-mix(in_srgb,var(--shiki-light)_92%,black)] dark:[&_span]:text-(--shiki-dark)"
              >
                {await highlight(code, { lang: 'typescript', components: { pre: ({ children }) => children } })}
              </pre>
              <div className="absolute top-3 right-(--cell-pad) max-[600px]:right-1">
                <CopyCodeButton code={code} />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-t border-(--edge) px-(--cell-pad) py-3 text-[0.8rem] leading-relaxed text-(--secondary-ink)">
              <p className="text-pretty">{t(`${id}Hint`)}</p>
              <Link
                className="inline-flex items-center gap-1.5 font-mono text-xs text-(--accent-ink) hover:underline"
                href={href}
              >
                {method}
                <ArrowRightIcon aria-hidden="true" size={14} />
              </Link>
            </div>
          </TabsContent>
        )),
      )}
    </Tabs>
  )
}
