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
          `group inline-flex cursor-pointer items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium transition-all outline-none focus-visible:ring-2`,
          'focus-visible:ring-primary/50',
          copied
            ? `border-green-200 bg-green-50 text-green-600 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-400`
            : `border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200`,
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
    <div className="flex flex-col gap-1.5 border-b border-neutral-100 py-1.5 last:border-0 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
      {client && (
        <div className="flex min-w-0 items-center">
          <Tooltip content={copied ? labels.copied : client}>
            <button
              className="group relative flex max-w-full cursor-pointer items-center gap-1 rounded-sm bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
              type="button"
              onClick={handleCopyClient}
            >
              <span className="truncate">{client}</span>
              {copied && <Check className="size-3 text-green-500" />}
            </button>
          </Tooltip>
        </div>
      )}

      <div className="flex flex-wrap gap-1">
        {client && headlessLabel && (
          <Tooltip content={<span className="block max-w-72">{headlessDescription}</span>}>
            <Link
              href="/overview/features/shared/server-calculation#headless-packages"
              aria-label={`${client}: ${headlessLabel}. ${headlessDescription}`}
              className={clsx(
                'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium outline-none hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-primary/50 dark:hover:bg-neutral-800',
                headless === 'supported'
                  ? 'border-green-200 text-green-700 dark:border-green-900/50 dark:text-green-400'
                  : 'border-neutral-200 text-neutral-500 dark:border-neutral-700 dark:text-neutral-400',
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
    },
    {
      visible: meta.license === true,
      icon: KeyRound,
      label: t('mdx-meta-data.license-label'),
      description: t('mdx-meta-data.license-required'),
      href: '/server/license',
    },
    {
      visible: mobile === true,
      icon: Smartphone,
      label: t('mdx-meta-data.mobile-support'),
      description: t('mdx-meta-data.mobile-support-desc'),
    },
    {
      visible: Boolean(meta.limitations),
      icon: CircleAlert,
      label: t('mdx-meta-data.limitations'),
      description: meta.limitations,
    },
  ].filter((item) => item.visible)

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/30 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900/30">
        <div className="flex items-center gap-2">
          {showTabs ? (
            <div className="flex items-center gap-0.5 rounded-md bg-neutral-200/50 p-0.5 dark:bg-neutral-800/50">
              <button
                onClick={() => setMode('preset')}
                className={clsx(
                  `relative flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-all outline-none focus-visible:ring-2`,
                  'focus-visible:ring-primary/50',
                  mode === 'preset'
                    ? `bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white`
                    : `text-neutral-500 hover:bg-neutral-200/50 dark:text-neutral-400 dark:hover:bg-neutral-700/50`,
                )}
              >
                <Box className="size-3.5" />
                {t('mdx-meta-data.preset-mode')}
              </button>
              <button
                className={clsx(
                  `relative flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-all outline-none focus-visible:ring-2`,
                  'focus-visible:ring-primary/50',
                  mode === 'plugin'
                    ? `bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white`
                    : `text-neutral-500 hover:bg-neutral-200/50 dark:text-neutral-400 dark:hover:bg-neutral-700/50`,
                )}
                onClick={() => setMode('plugin')}
              >
                <Puzzle className="size-3.5" />
                {t('mdx-meta-data.plugin-mode')}
              </button>
            </div>
          ) : (
            <div className="flex min-h-6.5 items-center gap-1.5 px-1.5">
              {mode === 'preset' ? (
                <Box className="size-4 text-neutral-500" />
              ) : (
                <Puzzle className="size-4 text-neutral-500" />
              )}
              <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {mode === 'preset' ? t('mdx-meta-data.preset-info') : t('mdx-meta-data.plugins-info')}
              </span>
            </div>
          )}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {metadataItems.map(({ icon: Icon, label, description, ...item }) => {
            const accessibleLabel = `${label}: ${description}`
            const className =
              'inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50'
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
                    <Icon aria-hidden="true" className="size-3.5" />
                  </Link>
                ) : (
                  <button type="button" aria-label={accessibleLabel} className={className}>
                    <Icon aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </Tooltip>
            )
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-3">
        {/* List */}
        <div className="flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
            >
              {currentItems.length > 0 ? (
                currentItems.map((item) => {
                  const facade = 'facade' in item ? item.facade : undefined
                  const key = [item.client, item.locale, item.style, facade].filter(Boolean).join(':')

                  return <PackageRow key={key} {...item} labels={labels} />
                })
              ) : (
                <div className="py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
                  {t('mdx-meta-data.no-items')}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
