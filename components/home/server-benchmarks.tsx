'use client'

import { ArrowUpRightIcon } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import { useState } from 'react'
import { Link } from '@/i18n/navigation'

// Single-request XLSX round trips on the 8 vCPU / 16 GiB node in the import/export report.
const workbooks = [
  { cells: 10_000, formulas: 1_500, p95: 70.7 },
  { cells: 100_000, formulas: 15_000, p95: 557.2 },
  { cells: 500_000, formulas: 75_000, p95: 2310.1 },
  { cells: 1_000_000, formulas: 150_000, p95: 4811.4 },
]
const maxTime = Math.max(...workbooks.map(({ p95 }) => p95))

export function ServerBenchmarks() {
  const t = useTranslations('home.benchmarks')
  const format = useFormatter()
  const [selected, setSelected] = useState(workbooks[workbooks.length - 1])
  const reports = [
    {
      href: '/server/collaboration/performance',
      label: t('collaboration'),
      workload: t('collaborationBody', { books: format.number(2_400) }),
      result: `${format.number(26)} ms`,
      statistic: 'P95',
    },
    {
      href: '/blog/rust-formula-performance',
      label: t('formula'),
      workload: t('formulaBody'),
      result: `${format.number(12.29)} s`,
      statistic: t('median'),
    },
  ]

  function seconds(ms: number) {
    return format.number(ms / 1000, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <>
      <div className="grid grid-cols-[2fr_3fr] items-center gap-x-12 px-(--cell-pad) pt-2 pb-6 max-[760px]:grid-cols-1 max-[760px]:gap-y-3 max-[760px]:pb-4 max-[600px]:px-0">
        <div>
          <h3 id="exchange-label" className="text-[0.89rem] font-semibold tracking-tight">
            {t('exchange')}
          </h3>
          <div aria-live="polite" aria-atomic="true">
            <div className="my-2 flex items-baseline gap-1.5">
              <span className="text-[2rem] leading-none font-[550] tracking-[-0.045em] tabular-nums max-[600px]:text-[1.75rem]">
                {selected.p95 < 1000 ? format.number(selected.p95) : seconds(selected.p95)}
              </span>
              <span className="text-base text-(--secondary-ink)">{selected.p95 < 1000 ? 'ms' : 's'}</span>
              <span className="ml-1 text-xs text-(--secondary-ink)">P95</span>
            </div>
            <p className="text-[0.8rem] leading-relaxed text-pretty text-(--secondary-ink)">
              {t('exchangeBody', { cells: selected.cells, formulas: selected.formulas })}
            </p>
          </div>
        </div>
        <div
          role="radiogroup"
          aria-labelledby="exchange-label"
          className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] gap-x-4 text-[0.78rem] text-(--secondary-ink) tabular-nums max-[600px]:gap-x-2"
        >
          {workbooks.map((book) => (
            <label
              key={book.cells}
              className="group/size relative col-span-full grid min-h-8 cursor-pointer grid-cols-subgrid items-center hover:text-(--ink) has-checked:font-semibold has-checked:text-(--ink) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--green-ink) max-[760px]:min-h-10"
            >
              <input
                className="size-3 cursor-pointer appearance-none rounded-full border border-[color-mix(in_srgb,var(--drawing)_50%,var(--paper))] group-hover/size:border-(--green-ink) checked:border-(--green-ink) checked:bg-(--green-ink) checked:shadow-[inset_0_0_0_2px_var(--paper)] forced-colors:appearance-auto"
                type="radio"
                name="xlsx-workbook"
                checked={book === selected}
                onChange={() => setSelected(book)}
              />
              <span>{t('cells', { cells: book.cells })}</span>
              <span aria-hidden="true" className="h-2 bg-(--wash)">
                <span
                  className="block h-full min-w-px bg-[color-mix(in_srgb,var(--drawing)_40%,var(--paper))] group-hover/size:bg-[color-mix(in_srgb,var(--drawing)_54%,var(--paper))] group-has-checked/size:border group-has-checked/size:border-(--green-ink) group-has-checked/size:[background:repeating-linear-gradient(-45deg,var(--green-ink)_0_1px,var(--paper)_1px_3px)]"
                  style={{ width: `${(book.p95 / maxTime) * 100}%` }}
                />
              </span>
              <span className="text-right whitespace-nowrap">{seconds(book.p95)} s</span>
            </label>
          ))}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-12 border-t border-(--edge) px-(--cell-pad) pt-3 max-[960px]:grid-cols-1 max-[600px]:px-0">
        {reports.map(({ href, label, result, statistic, workload }) => (
          <li key={href}>
            <Link href={href} className="group/report flex items-center gap-3 py-2 text-[0.8rem] max-[600px]:gap-2">
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-medium underline-offset-4 group-hover/report:underline group-focus-visible/report:underline">
                  {label}
                </span>
                <span className="text-xs text-(--secondary-ink) max-[600px]:basis-full min-[960px]:[&:not(:lang(zh))]:basis-full">
                  {workload}
                </span>
              </span>
              <span aria-hidden="true" className="home-leader" />
              <span className="whitespace-nowrap">
                <span className="font-medium">{result}</span>
                <span className="ml-1.5 text-xs text-(--secondary-ink)">{statistic}</span>
              </span>
              <ArrowUpRightIcon className="size-3.5 shrink-0 text-(--secondary-ink)" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
