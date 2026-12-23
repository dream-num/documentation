'use client'

import { ArrowDownIcon, CornerDownLeftIcon, LoaderCircleIcon, SearchIcon, XIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState } from 'react'
import type { IScopedSearchResult, SearchScope } from '@/lib/guides/search'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { getErrorCode } from '@/lib/errors/search'
import { getErrorMessages } from '@/messages/errors'

const searchScopes: SearchScope[] = ['all', 'overview', 'guides', 'server', 'ai', 'reference', 'errors', 'blog']

function getResultDotClass(result: IScopedSearchResult) {
  if (/\/guides\/sheets(?:\/|$)/.test(result.url)) return 'bg-[#35BD4B]'
  if (/\/guides\/docs(?:\/|$)/.test(result.url)) return 'bg-[#4B7DFF]'
  if (/\/guides\/slides(?:\/|$)/.test(result.url)) return 'bg-[#FF6B4B]'
  if (/\/guides\/bases(?:\/|$)/.test(result.url)) return 'bg-[#14B8A6]'
  if (/\/guides\/boards(?:\/|$)/.test(result.url)) return 'bg-[#8B5CF6]'
  if (/\/guides\/pdfs(?:\/|$)/.test(result.url)) return 'bg-[#E5484D]'
  if (result.source === 'ai') return 'bg-[#EC4899]'
  if (result.source === 'server') return 'bg-[#64748B]'
  if (result.source === 'reference') return 'bg-[#4B7DFF]'
  return 'bg-muted-foreground/60'
}

export function GuidesSearch({ lang, defaultScope = 'all' }: { lang: string; defaultScope?: SearchScope }) {
  const t = useTranslations()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<SearchScope>(defaultScope)
  const [activeIndex, setActiveIndex] = useState(0)
  const [retry, setRetry] = useState(0)
  const [response, setResponse] = useState<{
    key: string
    status: 'loading' | 'success' | 'error'
    results: IScopedSearchResult[]
  }>({ key: '', status: 'success', results: [] })
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const activeResultRef = useRef<HTMLAnchorElement>(null)
  const listId = useId()
  const trimmedQuery = query.trim()
  const requestKey = `${lang}:${scope}:${trimmedQuery}:${retry}`
  const results = trimmedQuery && response.key === requestKey ? response.results : []
  const isLoading = Boolean(trimmedQuery) && (response.key !== requestKey || response.status === 'loading')
  const hasError = response.key === requestKey && response.status === 'error'
  const activeResult = results[activeIndex]

  function scopeLabel(source: SearchScope) {
    return source === 'errors' ? getErrorMessages(lang).title : t(`search.scope.${source}`)
  }

  function changeOpen(value: boolean) {
    setOpen(value)
    if (value && !trimmedQuery) {
      setScope(
        pathname.startsWith('/overview')
          ? 'overview'
          : pathname.startsWith('/server')
            ? 'server'
            : pathname.startsWith('/ai')
              ? 'ai'
              : defaultScope,
      )
    }
  }

  function highlight(text: string) {
    if (!trimmedQuery) return text
    const index = text.toLocaleLowerCase().indexOf(trimmedQuery.toLocaleLowerCase())
    if (index < 0) return text
    return (
      <>
        {text.slice(0, index)}
        <mark className="bg-transparent font-semibold text-foreground underline decoration-primary/50 underline-offset-2">
          {text.slice(index, index + trimmedQuery.length)}
        </mark>
        {text.slice(index + trimmedQuery.length)}
      </>
    )
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
        event.preventDefault()
        triggerRef.current?.click()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open || !trimmedQuery) return
    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      setResponse({ key: requestKey, status: 'loading', results: [] })
      try {
        const code = getErrorCode(trimmedQuery)
        const params = new URLSearchParams({
          query: code ? `U${code}` : trimmedQuery,
          scope: code && scope === 'all' ? 'errors' : scope,
          locale: lang,
        })
        const result = await fetch(`/api/search?${params}`, { signal: controller.signal })
        if (!result.ok) throw new Error(`Search returned ${result.status}`)
        const data: IScopedSearchResult[] = await result.json()
        if (!controller.signal.aborted) {
          setResponse({ key: requestKey, status: 'success', results: data })
          setActiveIndex(0)
        }
      } catch {
        if (!controller.signal.aborted) setResponse({ key: requestKey, status: 'error', results: [] })
      }
    }, 180)
    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [lang, open, requestKey, scope, trimmedQuery])

  useEffect(() => {
    if (open) activeResultRef.current?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, activeResult, open])

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button
        ref={triggerRef}
        className="size-8 shrink-0 gap-2 text-xs text-muted-foreground shadow-none hover:text-foreground xl:w-52 xl:justify-start xl:border xl:border-(--separator) xl:bg-(--code) xl:px-2.5"
        aria-label={t('search.label')}
        aria-keyshortcuts="Meta+K Control+K"
        size="sm"
        type="button"
        variant="ghost"
        onClick={() => changeOpen(!open)}
      >
        <SearchIcon aria-hidden="true" className="size-3.5" />
        <span className="hidden min-w-0 flex-1 truncate text-left xl:block">{t('search.label')}</span>
        <kbd className="hidden rounded border border-(--separator) bg-card px-1 py-px font-mono text-[10px] text-muted-foreground xl:block">
          <span className="[[data-platform=mac]_&]:hidden">Ctrl K</span>
          <span className="hidden [[data-platform=mac]_&]:inline">⌘K</span>
        </kbd>
      </Button>
      <DialogContent
        className="top-4 flex max-h-[calc(100dvh-2rem)] max-w-2xl translate-y-0 flex-col gap-0 overflow-hidden rounded-lg border border-(--separator) bg-popover p-0 shadow-2xl sm:top-[12vh] sm:max-h-[76dvh]"
        showCloseButton={false}
        initialFocus={inputRef}
        finalFocus={triggerRef}
      >
        <DialogTitle className="sr-only">{t('search.label')}</DialogTitle>
        <DialogDescription className="sr-only">{t('search.description')}</DialogDescription>
        <div className="flex shrink-0 items-center gap-2.5 border-b border-(--separator) px-4 py-3 sm:px-4">
          {isLoading ? (
            <LoaderCircleIcon
              aria-hidden="true"
              className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none"
            />
          ) : (
            <SearchIcon aria-hidden="true" className="size-4 text-muted-foreground" />
          )}
          <input
            ref={inputRef}
            aria-label={t('search.label')}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={true}
            aria-controls={listId}
            aria-activedescendant={activeResult ? `${listId}-${activeIndex}` : undefined}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            value={query}
            maxLength={200}
            placeholder={t('search.description')}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={(event) => {
              if (results.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                event.preventDefault()
                setActiveIndex(
                  (index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length,
                )
              }
              if (event.key === 'Enter' && activeResult) {
                event.preventDefault()
                setOpen(false)
                router.push(activeResult.url)
              }
            }}
          />
          {query && (
            <button
              type="button"
              aria-label={t('search.clear')}
              className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              <XIcon aria-hidden="true" className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label={t('search.close')}
            className="rounded border border-(--separator) bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2"
            onClick={() => setOpen(false)}
          >
            ESC
          </button>
        </div>
        <div
          aria-label={t('search.scope-label')}
          className="flex shrink-0 gap-0.5 overflow-x-auto border-b border-(--separator) bg-docs-panel-head px-2.5"
          role="group"
        >
          {searchScopes.map((item) => (
            <button
              aria-pressed={scope === item}
              className={clsx(
                'relative h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium transition-colors after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 focus-visible:outline-2',
                scope === item
                  ? 'text-foreground after:bg-foreground'
                  : 'text-muted-foreground after:bg-transparent hover:text-foreground',
              )}
              key={item}
              type="button"
              onClick={() => {
                setScope(item)
                setActiveIndex(0)
                inputRef.current?.focus()
              }}
            >
              {scopeLabel(item)}
            </button>
          ))}
        </div>
        <div className="min-h-52 min-w-0 overflow-y-auto overscroll-contain p-2 sm:min-h-64">
          <div
            role="status"
            className={results.length ? 'sr-only' : 'px-5 py-12 text-center text-sm text-muted-foreground'}
          >
            {isLoading
              ? t('search.loading')
              : hasError
                ? t('search.error')
                : trimmedQuery
                  ? results.length
                    ? t('search.result-count', { count: results.length })
                    : t('search.no-result')
                  : t('search.type-to-search')}
          </div>
          {scope === 'errors' && !trimmedQuery && (
            <div className="-mt-8 mb-6 text-center text-sm">
              <Link href="/errors" className="underline underline-offset-4" onClick={() => setOpen(false)}>
                {getErrorMessages(lang).title}
              </Link>
            </div>
          )}
          {hasError && (
            <div className="-mt-8 mb-6 text-center">
              <Button size="sm" variant="outline" onClick={() => setRetry((value) => value + 1)}>
                {t('search.retry')}
              </Button>
            </div>
          )}
          {!isLoading && !hasError && trimmedQuery && !results.length && (
            <div className="-mt-8 mb-6 text-center text-xs text-muted-foreground">{t('search.no-result-hint')}</div>
          )}
          <ul id={listId} role="listbox" aria-label={t('search.label')} className="space-y-0.5">
            {results.map((result, index) => (
              <li key={result.id} role="presentation">
                <Link
                  ref={activeIndex === index ? activeResultRef : undefined}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  tabIndex={-1}
                  className={clsx(
                    'group flex items-center justify-between gap-3 rounded-md px-3 py-2.5 transition-colors outline-none',
                    activeIndex === index ? 'bg-accent' : 'hover:bg-accent/50',
                  )}
                  href={result.url}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className="min-w-0 flex-1">
                    <span className="mb-0.5 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className={clsx('size-1.5 shrink-0 rounded-full', getResultDotClass(result))}
                      />
                      <span className="shrink-0 font-medium">{scopeLabel(result.source)}</span>
                      {result.breadcrumbs.slice(0, -1).filter((part) => part !== scopeLabel(result.source)).length >
                      0 ? (
                        <span className="truncate opacity-80">
                          /{' '}
                          {result.breadcrumbs
                            .slice(0, -1)
                            .filter((part) => part !== scopeLabel(result.source))
                            .join(' / ')}
                        </span>
                      ) : null}
                    </span>
                    <span className="block truncate text-sm font-medium text-foreground">
                      {highlight(result.title)}
                    </span>
                    {result.content && (
                      <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {highlight(result.content)}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'shrink-0 rounded border border-(--separator) bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground',
                      activeIndex !== index && 'invisible',
                    )}
                  >
                    ↵
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-(--separator) bg-docs-panel-head px-4 py-2 text-[11px] text-muted-foreground">
          <span>
            {results.length > 0 ? t('search.result-count', { count: results.length }) : t('search.description')}
          </span>
          <span className="hidden items-center gap-3 sm:flex">
            <span className="flex items-center gap-1">
              <ArrowDownIcon aria-hidden="true" className="size-3" />
              {t('search.navigate')}
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeftIcon aria-hidden="true" className="size-3" />
              {t('search.open')}
            </span>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
