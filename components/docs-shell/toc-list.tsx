'use client'

import type { TOCItemType } from 'fumadocs-core/toc'
import type { MouseEvent } from 'react'
import { ArrowUpIcon, ChevronRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { clsx } from '@/lib/clsx'

const PROGRESS_RING_RADIUS = 6
const PROGRESS_RING_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RING_RADIUS
const SPY_LOCK_DURATION_MS = 550
const BACK_TO_TOP_THRESHOLD = 0.12

interface ITocChild {
  index: number
  item: TOCItemType
  subDepth: number
}

interface ITocSection {
  children: ITocChild[]
  parent: TOCItemType
  parentIndex: number
}

function groupTocSections(headings: TOCItemType[]): ITocSection[] {
  if (headings.length === 0) return []

  const baseDepth = Math.min(...headings.map((item) => item.depth))
  const sections: ITocSection[] = []

  headings.forEach((item, index) => {
    if (item.depth === baseDepth || sections.length === 0) {
      sections.push({
        children: [],
        parent: item,
        parentIndex: index,
      })
      return
    }

    sections.at(-1)?.children.push({
      index,
      item,
      subDepth: Math.max(0, item.depth - baseDepth - 1),
    })
  })

  return sections
}

function findSectionIndex(sections: ITocSection[], headingIndex: number): number {
  let result = 0
  for (let index = 0; index < sections.length; index++) {
    if (sections[index].parentIndex <= headingIndex) {
      result = index
    } else {
      break
    }
  }
  return result
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function TocList({ items, compact = false }: { items?: TOCItemType[]; lang: string; compact?: boolean }) {
  const headings = useMemo(() => items ?? [], [items])
  const headingsKey = useMemo(() => headings.map((item) => `${item.depth}:${item.url}`).join('|'), [headings])

  return <TocListContent key={headingsKey} compact={compact} headings={headings} />
}

function TocListContent({ headings, compact }: { headings: TOCItemType[]; compact: boolean }) {
  const t = useTranslations()
  const baseId = useId()
  const sections = useMemo(() => groupTocSections(headings), [headings])

  const navRef = useRef<HTMLElement>(null)
  const progressRingRef = useRef<SVGCircleElement>(null)
  const progressPctRef = useRef<HTMLSpanElement>(null)
  const sectionBarRefs = useRef(new Map<string, HTMLDivElement>())
  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const frameRef = useRef(0)
  const spyLockUntilRef = useRef(0)
  const isHoveringRef = useRef(false)
  const continuousProgressRef = useRef(0)
  const activeIndexRef = useRef(0)
  const activeSectionUrlRef = useRef<string | null>(sections[0]?.parent.url ?? null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState(false)
  const [manualExpanded, setManualExpanded] = useState<ReadonlySet<string>>(() => new Set())
  const [collapsedActiveUrl, setCollapsedActiveUrl] = useState<string | null>(null)

  const activeSectionIndex = useMemo(() => findSectionIndex(sections, activeIndex), [sections, activeIndex])

  const updateSectionBars = useCallback(
    (currentHeadingIndex: number, continuousProgress: number) => {
      const currentSecIdx = findSectionIndex(sections, currentHeadingIndex)

      sections.forEach((section, secIdx) => {
        const bar = sectionBarRefs.current.get(section.parent.url)
        if (!bar || section.children.length === 0) return

        if (secIdx < currentSecIdx) {
          bar.style.height = '100%'
          bar.style.opacity = '0.35'
          return
        }

        if (secIdx > currentSecIdx) {
          bar.style.height = '0%'
          bar.style.opacity = '0'
          return
        }

        const firstChildIndex = section.children[0].index
        const lastChildIndex = section.children.at(-1)?.index ?? firstChildIndex
        const ratio =
          currentHeadingIndex < firstChildIndex
            ? 0.08
            : Math.min(
                1,
                Math.max(0.12, (continuousProgress - firstChildIndex + 0.5) / (lastChildIndex - firstChildIndex + 1)),
              )

        bar.style.height = `${Math.round(ratio * 100)}%`
        bar.style.opacity = '1'
      })
    },
    [sections],
  )

  // Keep section progress bars in sync whenever activeIndex changes (e.g. click navigation).
  useEffect(() => {
    updateSectionBars(activeIndex, continuousProgressRef.current)
  }, [activeIndex, updateSectionBars])

  // ScrollSpy + continuous progress tracking.
  useEffect(() => {
    if (headings.length === 0) return

    const entries = headings.flatMap((item, index) => {
      const id = decodeURIComponent(item.url.replace(/^#/, ''))
      const element = document.getElementById(id)
      return element ? [{ element, index, url: item.url }] : []
    })

    if (entries.length === 0) return

    const scrollContainer = entries[0].element.closest<HTMLElement>('[data-doc-scroll-container]')
    scrollContainerRef.current = scrollContainer
    const scrollTarget: HTMLElement | Window = scrollContainer ?? window

    function updateProgressIndicators(fraction: number) {
      const clamped = Math.min(1, Math.max(0, fraction))
      if (progressRingRef.current) {
        progressRingRef.current.style.strokeDashoffset = (PROGRESS_RING_CIRCUMFERENCE * (1 - clamped)).toFixed(2)
      }
      if (progressPctRef.current) {
        progressPctRef.current.textContent = `${Math.round(clamped * 100)}%`
      }
      setShowBackToTop((previous) => {
        const next = clamped > BACK_TO_TOP_THRESHOLD
        return previous === next ? previous : next
      })
    }

    function updateScrollState() {
      frameRef.current = 0

      const scrollTop = scrollContainer ? scrollContainer.scrollTop : window.scrollY
      const maxScroll = scrollContainer
        ? Math.max(1, scrollContainer.scrollHeight - scrollContainer.clientHeight)
        : Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const fraction = Math.min(1, Math.max(0, scrollTop / maxScroll))
      updateProgressIndicators(fraction)

      if (performance.now() < spyLockUntilRef.current) {
        updateSectionBars(activeIndexRef.current, continuousProgressRef.current)
        return
      }

      const scrollBounds = scrollContainer?.getBoundingClientRect()
      const viewportTop = scrollBounds?.top ?? 0
      const viewportHeight = scrollBounds?.height ?? window.innerHeight
      const anchorY = viewportTop + Math.min(120, viewportHeight * 0.16)

      let primaryEntryIndex = 0
      for (let i = 0; i < entries.length; i++) {
        if (entries[i].element.getBoundingClientRect().top <= anchorY) {
          primaryEntryIndex = i
        } else {
          break
        }
      }

      let primaryHeadingIndex = entries[primaryEntryIndex].index
      let progress = primaryHeadingIndex

      if (primaryEntryIndex < entries.length - 1) {
        const currentTop = entries[primaryEntryIndex].element.getBoundingClientRect().top
        const nextTop = entries[primaryEntryIndex + 1].element.getBoundingClientRect().top
        const span = Math.max(1, nextTop - currentTop)
        const between = Math.min(1, Math.max(0, (anchorY - currentTop) / span))
        progress = primaryHeadingIndex + between * (entries[primaryEntryIndex + 1].index - primaryHeadingIndex)
      }

      if (fraction >= 0.99) {
        primaryHeadingIndex = entries.at(-1)?.index ?? primaryHeadingIndex
        progress = primaryHeadingIndex
      }

      const nextSectionUrl = sections[findSectionIndex(sections, primaryHeadingIndex)]?.parent.url ?? null
      if (nextSectionUrl !== activeSectionUrlRef.current) {
        activeSectionUrlRef.current = nextSectionUrl
        setCollapsedActiveUrl(null)
      }

      activeIndexRef.current = primaryHeadingIndex
      continuousProgressRef.current = progress
      updateSectionBars(primaryHeadingIndex, progress)
      setActiveIndex((previous) => (previous === primaryHeadingIndex ? previous : primaryHeadingIndex))
    }

    function scheduleUpdate() {
      if (frameRef.current) return
      frameRef.current = window.requestAnimationFrame(updateScrollState)
    }

    // Restore fragment navigation after streamed headings have mounted.
    document.querySelector('[data-doc-scroll-container] :target')?.scrollIntoView()
    scheduleUpdate()

    scrollTarget.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
      scrollTarget.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [headings, sections, updateSectionBars])

  // Gently keep the active TOC link visible inside the aside when scrolling the document.
  useEffect(() => {
    if (isHoveringRef.current) return
    const nav = navRef.current
    if (!nav) return

    const aside = nav.closest<HTMLElement>('aside')
    if (!aside || aside.scrollHeight <= aside.clientHeight) return

    const activeLink = nav.querySelector<HTMLAnchorElement>(`[data-toc-index="${activeIndex}"]`)
    if (!activeLink) return

    const frame = window.requestAnimationFrame(() => {
      const asideRect = aside.getBoundingClientRect()
      const linkRect = activeLink.getBoundingClientRect()
      const padding = 56

      if (linkRect.top < asideRect.top + padding || linkRect.bottom > asideRect.bottom - padding) {
        const targetTop =
          aside.scrollTop + (linkRect.top - asideRect.top) - aside.clientHeight / 2 + linkRect.height / 2
        aside.scrollTo({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          top: Math.max(0, targetTop),
        })
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [activeIndex])

  const handleLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, index: number, url: string) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return
      }

      const id = decodeURIComponent(url.replace(/^#/, ''))
      const targetElement = document.getElementById(id)
      if (!targetElement) return

      event.preventDefault()
      window.history.replaceState(null, '', url)

      activeIndexRef.current = index
      continuousProgressRef.current = index
      activeSectionUrlRef.current = sections[findSectionIndex(sections, index)]?.parent.url ?? null
      spyLockUntilRef.current = performance.now() + SPY_LOCK_DURATION_MS

      setActiveIndex(index)
      setCollapsedActiveUrl(null)
      updateSectionBars(index, index)

      targetElement.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [sections, updateSectionBars],
  )

  const handleToggleSection = useCallback((sectionUrl: string, isActiveSection: boolean, isCurrentlyOpen: boolean) => {
    if (isActiveSection) {
      setCollapsedActiveUrl(isCurrentlyOpen ? sectionUrl : null)
      return
    }

    setManualExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(sectionUrl)) {
        next.delete(sectionUrl)
      } else {
        next.add(sectionUrl)
      }
      return next
    })
  }, [])

  const handleBackToTop = useCallback(() => {
    spyLockUntilRef.current = 0
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    const scrollContainer = scrollContainerRef.current
    if (scrollContainer) {
      scrollContainer.scrollTo({ behavior, top: 0 })
    } else {
      window.scrollTo({ behavior, top: 0 })
    }
  }, [])

  return (
    <nav
      ref={navRef}
      aria-label={t('docs.toc.title')}
      className="text-sm"
      onMouseEnter={() => {
        isHoveringRef.current = true
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false
      }}
    >
      <div
        className={clsx(
          'flex items-center justify-between gap-2',
          compact ? 'relative max-md:min-h-11 md:mb-2.5' : 'mb-2.5',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {headings.length > 0 ? (
            <svg aria-hidden="true" className="size-3.5 shrink-0 -rotate-90" height="14" viewBox="0 0 16 16" width="14">
              <circle
                className="stroke-(--separator)"
                cx="8"
                cy="8"
                fill="none"
                r={PROGRESS_RING_RADIUS}
                strokeWidth="1.75"
              />
              <circle
                ref={progressRingRef}
                className="stroke-docs-accent transition-[stroke-dashoffset] duration-150 ease-linear motion-reduce:transition-none"
                cx="8"
                cy="8"
                fill="none"
                r={PROGRESS_RING_RADIUS}
                strokeDasharray={PROGRESS_RING_CIRCUMFERENCE}
                strokeDashoffset={PROGRESS_RING_CIRCUMFERENCE}
                strokeLinecap="round"
                strokeWidth="1.75"
              />
            </svg>
          ) : null}
          <p className="truncate text-xs font-medium text-muted-foreground">{t('docs.toc.title')}</p>
          {headings.length > 0 ? (
            <span
              ref={progressPctRef}
              aria-hidden="true"
              className="font-mono text-[11px] text-muted-foreground/75 tabular-nums"
            >
              0%
            </span>
          ) : null}
        </div>
        {headings.length > 0 ? (
          <button
            aria-hidden={!showBackToTop}
            className={clsx(
              'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-[color,opacity,background-color] duration-200 hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
              compact && 'max-md:hidden',
              showBackToTop ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
            onClick={handleBackToTop}
            tabIndex={showBackToTop ? 0 : -1}
            type="button"
          >
            <ArrowUpIcon aria-hidden="true" className="size-3" />
            <span>{t('docs.toc.back-to-top')}</span>
          </button>
        ) : null}
        {compact && sections.length > 0 && (
          <button
            aria-controls={baseId}
            aria-expanded={mobileExpanded}
            aria-label={t('docs.toc.title')}
            className="absolute inset-0 flex cursor-pointer items-center justify-end text-muted-foreground md:hidden"
            onClick={() => setMobileExpanded(!mobileExpanded)}
            type="button"
          >
            <ChevronRightIcon
              aria-hidden="true"
              className={clsx('size-4 motion-safe:transition-transform', mobileExpanded && 'rotate-90')}
            />
          </button>
        )}
      </div>

      {sections.length > 0 ? (
        <ol
          id={baseId}
          className={clsx(
            compact ? 'space-y-1 max-md:pb-4' : 'space-y-1.5',
            compact && !mobileExpanded && 'max-md:hidden',
          )}
        >
          {sections.map((section, sectionIndex) => {
            const hasChildren = section.children.length > 0
            const isActiveSection = sectionIndex === activeSectionIndex
            const isParentActive = activeIndex === section.parentIndex
            const isOpen =
              hasChildren &&
              ((isActiveSection && collapsedActiveUrl !== section.parent.url) ||
                (!isActiveSection && manualExpanded.has(section.parent.url)))
            const panelId = `${baseId}-section-${sectionIndex}`

            return (
              <li
                key={section.parent.url}
                className={clsx(
                  'rounded-lg transition-colors duration-200 motion-reduce:transition-none',
                  compact ? 'px-1.5 py-1' : 'px-2 py-1.5',
                  isActiveSection ? 'bg-docs-accent-soft/80' : 'hover:bg-muted/50',
                )}
              >
                <div className="flex items-center gap-1">
                  <a
                    aria-current={isParentActive ? 'location' : undefined}
                    className={clsx(
                      'min-w-0 flex-1 rounded py-0.5 text-[13px] leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                      '[&_code]:rounded-sm [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:font-normal',
                      '[&_code]:bg-muted [&_code]:text-muted-foreground hover:[&_code]:text-foreground',
                      isParentActive
                        ? 'font-semibold text-docs-accent [&_code]:bg-docs-accent-soft [&_code]:text-docs-accent'
                        : isActiveSection
                          ? 'font-medium text-foreground'
                          : 'font-medium text-muted-foreground hover:text-foreground',
                    )}
                    data-toc-index={section.parentIndex}
                    data-toc-link
                    href={section.parent.url}
                    onClick={(event) => handleLinkClick(event, section.parentIndex, section.parent.url)}
                  >
                    {section.parent.title}
                  </a>

                  {hasChildren && !isOpen ? (
                    <span
                      aria-hidden="true"
                      className="shrink-0 rounded-full bg-muted/85 px-1.5 py-px font-mono text-[10px] leading-tight text-muted-foreground tabular-nums"
                    >
                      {section.children.length}
                    </span>
                  ) : null}

                  {hasChildren ? (
                    <button
                      aria-controls={panelId}
                      aria-expanded={isOpen}
                      aria-label={isOpen ? t('docs.toc.collapse-section') : t('docs.toc.expand-section')}
                      className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-[color,background-color] duration-150 hover:bg-muted/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                      onClick={() => handleToggleSection(section.parent.url, isActiveSection, isOpen)}
                      type="button"
                    >
                      <ChevronRightIcon
                        aria-hidden="true"
                        className={clsx(
                          'size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                          isOpen && 'rotate-90',
                        )}
                      />
                    </button>
                  ) : null}
                </div>

                {hasChildren ? (
                  <div
                    aria-hidden={!isOpen}
                    className={clsx(
                      'grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    )}
                    id={panelId}
                  >
                    <div className="overflow-hidden">
                      <div className="relative mt-1 ml-2 border-l border-(--separator) pl-2.5">
                        <div
                          ref={(node) => {
                            if (node) {
                              sectionBarRefs.current.set(section.parent.url, node)
                            } else {
                              sectionBarRefs.current.delete(section.parent.url)
                            }
                          }}
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 -left-px w-0.5 rounded-full bg-docs-accent transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none"
                          style={{ height: '0%', opacity: 0 }}
                        />
                        <ol className="space-y-0.5 pb-0.5">
                          {section.children.map((child) => {
                            const isChildActive = activeIndex === child.index

                            return (
                              <li key={child.item.url}>
                                <a
                                  aria-current={isChildActive ? 'location' : undefined}
                                  className={clsx(
                                    'block rounded px-1.5 py-1 text-[12.5px] leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                                    '[&_code]:rounded-sm [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:font-normal',
                                    '[&_code]:bg-muted [&_code]:text-muted-foreground hover:[&_code]:text-foreground',
                                    isChildActive
                                      ? 'font-medium text-docs-accent [&_code]:bg-docs-accent-soft [&_code]:text-docs-accent'
                                      : 'text-muted-foreground hover:text-foreground',
                                  )}
                                  data-toc-index={child.index}
                                  data-toc-link
                                  href={child.item.url}
                                  onClick={(event) => handleLinkClick(event, child.index, child.item.url)}
                                  style={
                                    child.subDepth > 0
                                      ? { paddingInlineStart: `${0.375 + child.subDepth * (compact ? 0.55 : 0.65)}rem` }
                                      : undefined
                                  }
                                  tabIndex={isOpen ? undefined : -1}
                                >
                                  {child.item.title}
                                </a>
                              </li>
                            )
                          })}
                        </ol>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">{t('docs.toc.no-headings')}</p>
      )}
    </nav>
  )
}
