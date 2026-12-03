'use client'

import type { LucideIcon } from 'lucide-react'
import {
  Box,
  Check,
  CircleAlert,
  KeyRound,
  Languages,
  Palette,
  PlugZap,
  Puzzle,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Tooltip } from '@/components/tooltip'
import { Link } from '@/i18n/navigation'
import { clsx } from '@/lib/clsx'
import { PACKAGE_HEADLESS_SUPPORT } from '@/lib/docs/package-headless-support'

interface IMetaDataLabels {
  copied: string
  facade: string
  locale: string
  style: string
}

function CopyableTag({
  text,
  label,
  icon: Icon,
  successText,
}: {
  text: string
  label: string
  icon: LucideIcon
  successText: string
}) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }

    setCopied(true)
    setTimeout(setCopied, 2000, false)
  }

  return (
    <Tooltip content={copied ? successText : text}>
      <button
        onClick={handleCopy}
        type="button"
        className={clsx(
          'group inline-flex cursor-pointer items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
          copied
            ? 'border-docs-accent-border bg-docs-accent-soft text-docs-accent'
            : 'border-(--separator) bg-card text-muted-foreground hover:border-foreground/25 hover:bg-accent/60 hover:text-foreground',
        )}
      >
        {copied ? <Check className="size-3" /> : <Icon className="size-3" />}
        <span>{label}</span>
      </button>
    </Tooltip>
  )
}

function PackageRow({
  client,
  locale,
  style,
  facade,
  labels,
}: {
  client?: string
  locale?: string
  style?: string
  facade?: string
  labels: IMetaDataLabels
}) {
  const t = useTranslations('mdx-meta-data')
  const [copied, setCopied] = useState(false)
  const headless = (client && PACKAGE_HEADLESS_SUPPORT[client]) || 'unknown'
  const headlessLabel =
    headless === 'unsupported'
      ? null
      : t(headless === 'supported' || headless === 'unknown' ? `headless-${headless}` : 'headless-conditional')
  const headlessDescription = headless === 'unsupported' ? null : t(`headless-${headless}-desc`)

  async function handleCopyClient() {
    if (!client) return

    try {
      await navigator.clipboard.writeText(client)
    } catch {
      return
    }

    setCopied(true)
    setTimeout(setCopied, 2000, false)
  }

  if (!client && !locale && !style && !facade) return null

  return (
    <div className="flex flex-col gap-1.5 border-b border-(--separator) py-2 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      {client && (
        <div className="flex min-w-0 items-center">
          <Tooltip content={copied ? labels.copied : client}>
            <button
              className="group relative flex max-w-full cursor-pointer items-center gap-1.5 rounded border border-(--separator) bg-(--code) px-2 py-0.5 font-mono text-xs text-foreground transition-colors hover:border-foreground/25"
              type="button"
              onClick={handleCopyClient}
            >
              <span className="truncate">{client}</span>
              {copied && <Check className="size-3 shrink-0 text-docs-accent" />}
            </button>
          </Tooltip>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {client && headlessLabel && (
          <Tooltip content={<span className="block max-w-72">{headlessDescription}</span>}>
            <Link
              href="/overview/features/shared/server-calculation#headless-packages"
              aria-label={`${client}: ${headlessLabel}. ${headlessDescription}`}
              className={clsx(
                'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                headless === 'supported'
                  ? 'border-docs-accent-border bg-docs-accent-soft text-docs-accent hover:bg-docs-accent/15'
                  : 'border-(--separator) bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground',
              )}
            >
              <Terminal aria-hidden="true" className="size-3" />
              <span>{headlessLabel}</span>
            </Link>
          </Tooltip>
        )}
        {locale && <CopyableTag text={locale} label={labels.locale} icon={Languages} successText={labels.copied} />}
        {style && <CopyableTag text={style} label={labels.style} icon={Palette} successText={labels.copied} />}
        {facade && <CopyableTag text={facade} label={labels.facade} icon={PlugZap} successText={labels.copied} />}
      </div>
    </div>
  )
}

export function MetaData(props: {
  lang: string
  meta: {
    preset: Array<{
      client?: string
      locale?: string
      style?: string
    }>
    plugins?: Array<{
      client?: string
      locale?: string
      style?: string
      facade?: string
    }>
    server: boolean | 'optional'
    mobile?: boolean
    license?: boolean
    limitations?: string
  }
}) {
  const { meta } = props
  const t = useTranslations()
  const { preset = [], plugins = [], server = false, mobile = false } = meta

  const [selectedMode, setMode] = useState<'preset' | 'plugin'>('preset')

  const showTabs = preset.length > 0 && plugins.length > 0
  const mode = showTabs ? selectedMode : preset.length ? 'preset' : 'plugin'
  const currentItems = mode === 'preset' ? preset : plugins

  const labels: IMetaDataLabels = {
    copied: t('mdx-meta-data.copied'),
    facade: t('mdx-meta-data.facade'),
    locale: t('mdx-meta-data.locale'),
    style: t('mdx-meta-data.style'),
  }

  const metadataItems = [
    {
      visible: Boolean(server),
      icon: Server,
      label: t('mdx-meta-data.server-label'),
      description: t(server === 'optional' ? 'mdx-meta-data.server-optional' : 'mdx-meta-data.server-required'),
      href: '/server',
      tone: 'neutral' as const,
    },
    {
      visible: meta.license === true,
      icon: KeyRound,
      label: t('mdx-meta-data.license-label'),
      description: t('mdx-meta-data.license-required'),
      href: '/server/license',
      tone: 'warn' as const,
    },
    {
      visible: mobile === true,
      icon: Smartphone,
      label: t('mdx-meta-data.mobile-support'),
      description: t('mdx-meta-data.mobile-support-desc'),
      tone: 'neutral' as const,
    },
    {
      visible: Boolean(meta.limitations),
      icon: CircleAlert,
      label: t('mdx-meta-data.limitations'),
      description: meta.limitations,
      tone: 'warn' as const,
    },
  ].filter((item) => item.visible)

  return (
    <div className="not-prose my-5 overflow-hidden rounded-md border border-(--separator) bg-card">
      {/* Header */}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-b border-(--separator) bg-docs-panel-head px-2.5">
        <div className="flex items-center">
          {showTabs ? (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setMode('preset')}
                className={clsx(
                  'relative flex h-9 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-medium transition-colors outline-none after:pointer-events-none after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:ring-inset',
                  mode === 'preset'
                    ? 'text-foreground after:bg-docs-accent'
                    : 'text-muted-foreground after:bg-transparent hover:text-foreground',
                )}
              >
                <Box className="size-3.5" />
                {t('mdx-meta-data.preset-mode')}
              </button>
              <button
                type="button"
                className={clsx(
                  'relative flex h-9 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-medium transition-colors outline-none after:pointer-events-none after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:ring-inset',
                  mode === 'plugin'
                    ? 'text-foreground after:bg-docs-accent'
                    : 'text-muted-foreground after:bg-transparent hover:text-foreground',
                )}
                onClick={() => setMode('plugin')}
              >
                <Puzzle className="size-3.5" />
                {t('mdx-meta-data.plugin-mode')}
              </button>
            </div>
          ) : (
            <div className="flex h-9 items-center gap-1.5 px-1">
              {mode === 'preset' ? (
                <Box className="size-3.5 text-muted-foreground" />
              ) : (
                <Puzzle className="size-3.5 text-muted-foreground" />
              )}
              <span className="text-xs font-semibold text-foreground">
                {mode === 'preset' ? t('mdx-meta-data.preset-info') : t('mdx-meta-data.plugins-info')}
              </span>
            </div>
          )}
        </div>
        {metadataItems.length > 0 ? (
          <div className="ml-auto flex flex-wrap items-center gap-1.5 py-1">
            {metadataItems.map(({ icon: Icon, label, description, tone, ...item }) => {
              const accessibleLabel = `${label}: ${description}`
              const className = clsx(
                'inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                tone === 'warn'
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-700 hover:bg-amber-500/15 dark:text-amber-300'
                  : 'border-(--separator) bg-card text-foreground/80 hover:border-foreground/25 hover:text-foreground',
              )
              const content = (
                <span className="block max-w-64">
                  <strong className="mb-1 block">{label}</strong>
                  {description}
                </span>
              )

              return (
                <Tooltip key={label} content={content}>
                  {'href' in item && item.href ? (
                    <Link href={item.href} aria-label={accessibleLabel} className={className}>
                      <Icon aria-hidden="true" className="size-3 shrink-0" />
                      <span>{label}</span>
                    </Link>
                  ) : (
                    <button type="button" aria-label={accessibleLabel} className={className}>
                      <Icon aria-hidden="true" className="size-3 shrink-0" />
                      <span>{label}</span>
                    </button>
                  )}
                </Tooltip>
              )
            })}
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="px-3">
        {/* List */}
        <div className="flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
            >
              {currentItems.length > 0 ? (
                currentItems.map((item) => {
                  const facade = 'facade' in item ? item.facade : undefined
                  const key = [item.client, item.locale, item.style, facade].filter(Boolean).join(':')

                  return <PackageRow key={key} {...item} labels={labels} />
                })
              ) : (
                <div className="py-5 text-center text-xs text-muted-foreground">{t('mdx-meta-data.no-items')}</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
