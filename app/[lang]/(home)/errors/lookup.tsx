'use client'

import type { ReactNode } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  LockKeyholeIcon,
  PackageIcon,
  RotateCcwIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'
import { useLocale } from 'next-intl'
import { memo, useRef, useState } from 'react'
import type { ActionFilter, DiagnosticCode } from '@/lib/errors/lookup'
import { FrameBox } from '@/components/home/frame-box'
import { Link, useRouter } from '@/i18n/navigation'
import { catalog } from '@/lib/errors/catalog'
import { getErrorLabels } from '@/lib/errors/labels'
import { extractCodes, filterCodes, findCodes, knownCode } from '@/lib/errors/lookup'

interface ILookupProps {
  children: ReactNode
  titles: Record<DiagnosticCode, string>
}

interface IPackageFilterProps {
  packages: Map<string, number>
  owner: string
  onChange: (owner: string) => void
}

function PackageFilter({ packages, owner, onChange }: IPackageFilterProps) {
  const labels = getErrorLabels(useLocale())
  const names = [...packages.keys()].toSorted((a, b) =>
    a.slice(a.indexOf('/') + 1).localeCompare(b.slice(b.indexOf('/') + 1), 'en'),
  )

  return (
    <Combobox.Root
      items={['', ...names]}
      value={owner}
      itemToStringLabel={(name) => name || labels.allPackages}
      onValueChange={(name) => onChange(name ?? '')}
      autoHighlight
    >
      <Combobox.Trigger
        className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-(--edge) bg-(--paper) px-3 text-[0.8125rem] hover:border-(--drawing) focus-visible:outline-2 focus-visible:outline-offset-2 max-[800px]:col-span-2"
        title={owner || labels.allPackages}
      >
        <PackageIcon size={15} aria-hidden="true" className="shrink-0 text-(--secondary-ink)" />
        <span className="truncate">{owner || labels.allPackages}</span>
        <ChevronDownIcon size={14} aria-hidden="true" className="ml-auto shrink-0 text-(--secondary-ink)" />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner align="end" sideOffset={5} className="z-50 home-palette">
          <Combobox.Popup className="flex max-h-(--available-height) w-[min(23rem,100vw-2rem)] flex-col overflow-hidden rounded-lg border border-(--edge) bg-(--paper) text-(--ink) shadow-lg">
            <div className="flex shrink-0 items-center gap-2 border-b border-(--edge) px-3">
              <SearchIcon size={15} aria-hidden="true" className="text-(--secondary-ink)" />
              <Combobox.Input
                aria-label={labels.searchPackages}
                placeholder={labels.searchPackages}
                className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--secondary-ink) max-[600px]:text-base"
              />
            </div>
            <Combobox.Empty className="py-5 text-center text-sm text-(--secondary-ink) empty:hidden">
              {labels.noPackages}
            </Combobox.Empty>
            <Combobox.List className="max-h-72 overflow-y-auto overscroll-contain p-1 empty:hidden">
              {(name: string) => (
                <Combobox.Item
                  key={name}
                  value={name}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-2.5 text-[0.8125rem] outline-none data-highlighted:bg-(--tint)"
                >
                  <span className="size-3.5 shrink-0">
                    <Combobox.ItemIndicator>
                      <CheckIcon size={14} aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </span>
                  <span className="wrap-anywhere">{name || labels.allPackages}</span>
                  <span className="ml-auto font-mono text-xs text-(--secondary-ink)">{packages.get(name)}</span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

export function Lookup({ children, titles }: ILookupProps) {
  const labels = getErrorLabels(useLocale())
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLElement>(null)
  const allActions = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [owner, setOwner] = useState('')
  const [action, setAction] = useState<ActionFilter>('all')
  const filtered = !!owner || action !== 'all'
  const matches = findCodes(query, (code) => titles[code])
  const { results, counts, packages } = filterCodes(matches, owner, action)

  function changeFilters(nextOwner: string, nextAction: ActionFilter) {
    setOwner(nextOwner)
    setAction(nextAction)
    if (list.current && list.current.getBoundingClientRect().top < 0) list.current.scrollIntoView()
  }

  function clear() {
    setQuery('')
    input.current?.focus()
  }

  return (
    <>
      <header className="home-grid relative isolate px-[20%] pt-[clamp(3.25rem,5vw,4.5rem)] pb-25 text-center max-[1024px]:px-[6%] max-[1024px]:pb-21 max-[600px]:px-5 max-[600px]:pt-10">
        {children}
        <div className="mx-auto max-w-[36rem]">
          <form
            role="search"
            className="flex h-13 items-center gap-3 rounded-[10px] border border-(--edge) bg-(--paper) px-4 shadow-[0_2px_5px_#00000009] focus-within:border-(--drawing) focus-within:ring-3 focus-within:ring-(--tint) max-[600px]:gap-2 max-[600px]:px-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (results.length === 1 && knownCode(results[0])) router.push(`/errors/${results[0]}`)
            }}
          >
            <SearchIcon size={19} aria-hidden="true" className="shrink-0 text-(--secondary-ink)" />
            <input
              ref={input}
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label={labels.placeholder}
              aria-describedby="paste-notice"
              placeholder={labels.placeholder}
              className="h-full min-w-0 flex-1 bg-transparent text-[0.925rem] outline-none placeholder:text-(--secondary-ink) max-[600px]:text-base max-[600px]:placeholder:text-[0.8rem]"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && !event.nativeEvent.isComposing) clear()
              }}
              onPaste={(event) => {
                const ids = extractCodes(event.clipboardData.getData('text/plain'))
                if (ids.length) {
                  event.preventDefault()
                  setQuery(ids.join(' '))
                }
              }}
            />
            {query && (
              <button
                type="button"
                aria-label={labels.clear}
                className="grid size-8 shrink-0 place-items-center rounded hover:bg-(--wash)"
                onClick={clear}
              >
                <XIcon size={16} aria-hidden="true" />
              </button>
            )}
          </form>
          <p id="paste-notice" className="mt-3 flex items-center justify-center gap-1.5 text-xs text-(--secondary-ink)">
            <LockKeyholeIcon className="shrink-0" size={12} aria-hidden="true" />
            {labels.privacy}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-(--hub-offset) left-1/2 grid size-(--hub-size) -translate-x-1/2 translate-y-1/2 place-items-center rounded-[10px] border border-(--edge) bg-(--paper) before:size-1/2 before:home-emblem"
        />
      </header>
      <FrameBox className="mx-auto mt-6 w-(--home-width) before:z-20">
        <dl className="relative grid border-b border-(--edge) before:absolute before:bottom-full before:left-1/2 before:h-[calc(var(--hub-offset)+1.5rem-var(--hub-size)/2)] before:border-l before:border-(--edge) min-[760px]:grid-cols-2">
          {(['fail', 'report'] as const).map((kind) => (
            <div
              key={kind}
              className="border-(--edge) px-(--cell-pad) py-4 max-[760px]:last:border-t min-[760px]:last:border-l"
            >
              <dt className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                <code className={kind === 'fail' ? 'text-[#b03226] dark:text-[#ff9186]' : 'text-(--violet-ink)'}>
                  {kind === 'fail' ? 'Fail' : 'Report'}
                </code>
                {labels[kind]}
              </dt>
              <dd className="mt-1 text-[0.8125rem] leading-relaxed text-pretty text-(--secondary-ink)">
                {labels.effects[kind]}
              </dd>
            </div>
          ))}
        </dl>
        <section ref={list} className="scroll-mt-12">
          <div className="sticky top-12 z-10 grid grid-cols-[minmax(max-content,1fr)_auto_minmax(12rem,19.5rem)] items-center gap-3 border-b border-(--edge) bg-(--wash) px-(--cell-pad) py-3 max-[800px]:grid-cols-[1fr_auto] max-[800px]:gap-2">
            <div className="flex flex-wrap items-center gap-x-3 max-[540px]:gap-x-1">
              <h2
                aria-live="polite"
                aria-atomic="true"
                className="flex items-center gap-2 text-sm font-semibold max-[540px]:text-xs"
              >
                {labels[query.trim() || filtered ? 'matches' : 'browse']}
                <span className="font-mono text-xs font-normal text-(--secondary-ink)">{results.length}</span>
              </h2>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    changeFilters('', 'all')
                    allActions.current?.focus({ preventScroll: true })
                  }}
                  className="flex h-8 items-center justify-center gap-1.5 rounded text-xs whitespace-nowrap text-(--secondary-ink) hover:text-(--ink) max-[540px]:w-8 max-[540px]:hover:bg-(--tint)"
                  title={labels.reset}
                >
                  <RotateCcwIcon size={14} aria-hidden="true" />
                  <span className="max-[540px]:sr-only">{labels.reset}</span>
                </button>
              )}
            </div>
            <fieldset className="flex h-9 items-stretch rounded-md border border-(--edge) bg-(--paper) p-0.5 max-[800px]:justify-self-end">
              <legend className="sr-only">{labels.behavior}</legend>
              {(['all', 'fail', 'report'] as const).map((value) => (
                <label
                  key={value}
                  title={labels[value]}
                  className="flex cursor-pointer items-center gap-1.5 rounded px-3 text-[0.8125rem] font-medium text-(--secondary-ink) hover:text-(--ink) has-checked:bg-(--ink) has-checked:text-(--paper) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 max-[540px]:px-2 max-[540px]:text-xs"
                >
                  <input
                    ref={value === 'all' ? allActions : undefined}
                    type="radio"
                    className="sr-only"
                    name="action"
                    value={value}
                    checked={action === value}
                    onChange={() => changeFilters(owner, value)}
                  />
                  {value === 'all' ? labels.all : value === 'fail' ? 'Fail' : 'Report'}
                  {value !== 'all' && (
                    <span className="font-mono text-[0.7rem] max-[540px]:hidden">{counts[value]}</span>
                  )}
                </label>
              ))}
            </fieldset>
            <PackageFilter packages={packages} owner={owner} onChange={(name) => changeFilters(name, action)} />
          </div>
          {results.length === 0 && (
            <div role="status" className="px-5 py-14 text-center">
              {matches.length ? (
                <p className="text-base font-semibold">{labels.filteredEmpty}</p>
              ) : (
                <>
                  <p className="text-base font-semibold">{labels.unknown}</p>
                  <p className="mt-2 text-(--secondary-ink)">{labels.check}</p>
                  <button type="button" onClick={clear} className="mt-5 underline underline-offset-4">
                    {labels.clear}
                  </button>
                </>
              )}
            </div>
          )}
          <ul className="divide-y divide-(--edge)">
            {results.map((code) => (
              <ResultRow key={code} code={code} titles={titles} />
            ))}
          </ul>
        </section>
      </FrameBox>
    </>
  )
}

interface IResultRowProps {
  code: string
  titles: ILookupProps['titles']
}

const ResultRow = memo(function ResultRow({ code, titles }: IResultRowProps) {
  const labels = getErrorLabels(useLocale())
  if (!knownCode(code)) {
    return (
      <li className="flex flex-wrap gap-4 px-(--cell-pad) py-5">
        <code>{code}</code>
        <p>
          {labels.unknown} · {labels.check}
        </p>
      </li>
    )
  }
  const { action, member, owner } = catalog[code]
  return (
    <li>
      <Link
        href={`/errors/${code}`}
        prefetch={false}
        className="group grid scroll-mt-44 grid-cols-[5.25rem_minmax(0,1fr)_minmax(12rem,24%)_5.5rem_1.2rem] items-center gap-x-4 gap-y-1 px-(--cell-pad) py-4 hover:bg-(--wash) focus-visible:outline-offset-[-2px] max-[800px]:grid-cols-[minmax(0,1fr)_auto_1.1rem] max-[800px]:gap-x-2"
      >
        <code className="font-mono text-[0.88rem] font-medium tracking-tight">{code}</code>
        <div className="min-w-0 max-[800px]:col-span-2 max-[800px]:row-start-2">
          <h3 className="text-[0.925rem] font-[550] tracking-tight text-pretty">{titles[code]}</h3>
          <code className="mt-0.5 block font-mono text-xs wrap-anywhere text-(--secondary-ink)">{member}</code>
        </div>
        <code className="font-mono text-xs wrap-anywhere text-(--secondary-ink) max-[800px]:col-span-2 max-[800px]:row-start-3">
          {owner}
        </code>
        <span
          title={labels[action]}
          className={`flex items-center gap-2 font-mono text-xs font-medium max-[800px]:col-start-2 max-[800px]:row-start-1 ${action === 'fail' ? 'text-[#b03226] dark:text-[#ff9186]' : 'text-(--violet-ink)'}`}
        >
          <span aria-hidden="true" className={`size-1.5 bg-current ${action === 'report' ? 'rounded-full' : ''}`} />
          {action === 'fail' ? 'Fail' : 'Report'}
        </span>
        <ArrowRightIcon
          size={16}
          aria-hidden="true"
          className="text-(--secondary-ink) group-hover:text-(--ink) motion-safe:transition-transform motion-safe:group-hover:translate-x-1 max-[800px]:col-start-3 max-[800px]:row-span-3 max-[800px]:row-start-1"
        />
      </Link>
    </li>
  )
})
