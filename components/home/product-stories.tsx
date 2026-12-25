'use client'

import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GitMergeIcon,
  UsersIcon,
  ChartColumnIcon,
  PauseIcon,
  PlayIcon,
  ReceiptTextIcon,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { FrameBox } from '@/components/home/frame-box'
import { StorySource, StoryOutcome } from '@/components/home/story-preview'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Link } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'

const stories = [
  { id: 'progress', icon: ChartColumnIcon, product: 'slides', href: '/overview/features/shared/embed' },
  {
    id: 'quote',
    icon: ReceiptTextIcon,
    product: 'bases',
    href: '/guides/pdfs/features/core/annotations-and-native-text',
  },
  { id: 'team', icon: UsersIcon, product: 'boards', href: '/guides/boards/features/comments' },
  { id: 'review', icon: GitMergeIcon, product: 'docs', href: '/ai/worktree' },
] as const

const sceneDuration = 5300
const sceneCues = [1200, 2050, 3400]

export function ProductStories({ className }: { className: string }) {
  const t = useTranslations('home.stories')
  const section = useRef<HTMLElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const elapsed = useRef(0)
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState(0)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [autoplay, setAutoplay] = useState(true)
  const [linkFocused, setLinkFocused] = useState(false)
  const story = stories[index]
  const edited = reduced || phase >= 1
  const updated = reduced || phase >= 2
  const confirmed = reduced || phase >= 3

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inViewport = false
    function update() {
      setVisible(inViewport && !document.hidden)
      setReduced(motion.matches)
    }
    const observer = new IntersectionObserver((entries) => {
      inViewport = entries[entries.length - 1].isIntersecting
      update()
    })
    observer.observe(section.current!)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    elapsed.current = 0
  }, [index])

  useEffect(() => {
    if (!visible || reduced || linkFocused) return

    // Resume from the same point after scrolling away or hiding the page.
    const offset = elapsed.current
    const start = performance.now()
    const timers: number[] = []
    for (const [i, cue] of sceneCues.entries()) {
      if (cue > offset) timers.push(window.setTimeout(() => setPhase(i + 1), cue - offset))
    }

    // Pausing rotation still lets a manually selected example play to its conclusion.
    let playback: Animation | undefined
    if (autoplay) {
      playback = progress.current?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
        duration: sceneDuration,
        delay: -offset,
        fill: 'both',
      })
      timers.push(
        window.setTimeout(() => {
          setPhase(0)
          setIndex((current) => (current + 1) % stories.length)
        }, sceneDuration - offset),
      )
    }
    return () => {
      elapsed.current = Math.min(sceneDuration, offset + performance.now() - start)
      timers.forEach((timer) => window.clearTimeout(timer))
      playback?.cancel()
    }
  }, [index, visible, reduced, autoplay, linkFocused])

  function selectStory(nextIndex: number) {
    setPhase(0)
    setIndex((nextIndex + stories.length) % stories.length)
  }

  const control =
    'grid size-7 cursor-pointer place-items-center rounded-sm text-(--secondary-ink) transition-colors hover:bg-(--wash) hover:text-(--ink) focus-visible:text-(--ink) max-[850px]:size-8'
  return (
    <section id="product-stories" ref={section} aria-labelledby="stories-heading" className={className}>
      <Tabs value={index} onValueChange={(value) => selectStory(Number(value))} className="gap-0">
        <div className="mb-4 flex items-center gap-x-5 max-[850px]:mb-3 max-[850px]:flex-wrap max-[850px]:gap-x-3 max-[850px]:gap-y-2">
          <h2
            id="stories-heading"
            className="text-[1.18rem] leading-[1.45] font-[620] tracking-[-0.035em] max-[600px]:text-[1.1rem]"
          >
            {t('title')}
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-(--edge)" />
          <TabsList
            aria-labelledby="stories-heading"
            activateOnFocus
            className="h-auto justify-start gap-6 rounded-none bg-transparent p-0 max-[850px]:order-last max-[850px]:w-full max-[850px]:justify-between max-[850px]:gap-2"
          >
            {stories.map(({ id, icon: Icon, product }, i) => (
              <TabsTrigger
                key={id}
                value={i}
                data-product={product}
                className="group/story relative min-h-8 flex-none cursor-pointer gap-1.5 rounded-none border-none p-0 text-[0.8rem] font-medium text-(--secondary-ink) hover:text-(--ink) data-active:bg-transparent data-active:text-(--ink) data-active:shadow-none max-[580px]:text-xs max-[470px]:gap-1 max-[420px]:text-[0.73rem] max-[360px]:text-[0.66rem] dark:text-(--secondary-ink) dark:data-active:bg-transparent dark:data-active:text-(--ink)"
              >
                <Icon
                  aria-hidden="true"
                  className="size-3.5 group-hover/story:text-(--product-color) group-data-active/story:text-(--product-color) max-[500px]:hidden"
                />
                {t(`${id}Tab`)}
                {i === index && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-(--edge)">
                    <span ref={progress} className="block size-full origin-left bg-(--drawing)" />
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          <span aria-hidden="true" className="h-3.5 w-px bg-(--edge) max-[850px]:hidden" />
          <div className="-mx-1.5 flex items-center">
            <button
              type="button"
              className={control}
              onClick={() => selectStory(index - 1)}
              aria-label={t('previous')}
              title={t('previous')}
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              className={clsx(control, 'motion-reduce:hidden')}
              aria-label={t(autoplay ? 'pause' : 'play')}
              title={t(autoplay ? 'pause' : 'play')}
              onClick={() => setAutoplay(!autoplay)}
            >
              {autoplay ? <PauseIcon className="size-3 fill-current" /> : <PlayIcon className="size-3 fill-current" />}
            </button>
            <button
              type="button"
              className={control}
              onClick={() => selectStory(index + 1)}
              aria-label={t('next')}
              title={t('next')}
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        </div>
        <FrameBox className="px-(--cell-pad) pt-6 pb-5 max-[850px]:pt-5">
          <div className="grid">
            {stories.map(({ id, href }, i) => (
              <TabsContent
                key={id}
                value={i}
                keepMounted
                hidden={false}
                className={clsx(
                  'col-start-1 row-start-1',
                  i === index ? 'motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in' : 'invisible',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <h3 className="text-[1.075rem] leading-[1.45] font-semibold tracking-[-0.025em] max-[600px]:text-[0.95rem]">
                    {t(`${id}Title`)}
                  </h3>
                  <Link
                    href={href}
                    onFocus={(event) => setLinkFocused(event.currentTarget.matches(':focus-visible'))}
                    onBlur={() => setLinkFocused(false)}
                    className="inline-flex items-center gap-1.5 text-[0.79rem] text-(--secondary-ink) hover:text-(--accent-ink) max-[600px]:text-xs"
                  >
                    {t(`${id}Link`)} <ArrowRightIcon className="size-3.5" />
                  </Link>
                </div>
                <p className="mt-1.5 text-[0.83rem] leading-relaxed text-pretty text-(--secondary-ink) max-[600px]:text-xs max-[600px]:leading-relaxed">
                  {t(`${id}Body`)}
                </p>
              </TabsContent>
            ))}
          </div>
          <div className="relative isolate mt-4 block w-full before:absolute before:-inset-2 before:-z-1 before:mask-[radial-gradient(ellipse_65%_90%,black_22%,transparent)] before:[background:radial-gradient(circle,var(--dot)_0.7px,transparent_0.95px)_center/9px_9px] max-[850px]:mt-3">
            <div
              key={story.id}
              aria-hidden="true"
              data-product={story.product}
              className="flex min-h-60 items-center justify-center motion-safe:animate-in motion-safe:duration-350 motion-safe:fade-in max-[850px]:mx-auto max-[850px]:min-h-0 max-[850px]:max-w-110 max-[850px]:flex-col"
            >
              <StorySource story={story.id} edited={story.id === 'review' ? confirmed : edited} />
              <svg
                viewBox="0 0 150 120"
                preserveAspectRatio="none"
                className="h-32 w-[14%] text-(--drawing) max-[850px]:hidden"
                stroke="currentColor"
                strokeWidth="1.2"
                fill="none"
              >
                <path d="M0 102H48C77 102 73 60 102 60H149M144 55L149 60L144 65" opacity=".55" />
                <path
                  d="M0 102H48C77 102 73 60 102 60H149"
                  pathLength="100"
                  strokeDasharray="14 105"
                  strokeDashoffset={edited && !updated ? -100 : 14}
                  stroke="var(--product-color)"
                  strokeWidth="2"
                  className={
                    edited && !updated
                      ? 'motion-safe:transition-[stroke-dashoffset] motion-safe:duration-850 motion-safe:ease-linear'
                      : ''
                  }
                />
                <circle cx="48" cy="102" r="2.8" fill="var(--product-color)" stroke="none" />
              </svg>
              <svg
                className="h-5 w-4 text-(--secondary-ink) min-[851px]:hidden"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 16 20"
              >
                <path d="M8 0V19M4 15L8 19L12 15" />
                <path
                  d="M8 0V19"
                  stroke="var(--product-color)"
                  strokeWidth="2"
                  strokeDasharray="6 24"
                  strokeDashoffset={edited && !updated ? -19 : 6}
                  className={
                    edited && !updated ? 'motion-safe:transition-[stroke-dashoffset] motion-safe:duration-850' : ''
                  }
                />
              </svg>
              <StoryOutcome story={story.id} edited={edited} updated={updated} confirmed={confirmed} />
            </div>
          </div>
        </FrameBox>
      </Tabs>
    </section>
  )
}
