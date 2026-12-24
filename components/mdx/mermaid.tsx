'use client'

import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

interface IMermaidProps {
  chart: string
}

export function Mermaid({ chart }: IMermaidProps) {
  const t = useTranslations('common')
  const [zoom, setZoom] = useState(1)
  const [naturalWidth, setNaturalWidth] = useState<number>()
  const id = useId()
  const [svg, setSvg] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const bindFunctionsRef = useRef<((element: Element) => void) | undefined>(undefined)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (!resolvedTheme || !containerRef.current) return
    const container = containerRef.current
    const controller = new AbortController()

    async function renderChart() {
      const { default: mermaid } = await import('mermaid')

      try {
        if (controller.signal.aborted) return
        const dark = resolvedTheme === 'dark'
        const foreground = dark ? '#ececef' : '#232428'
        const muted = dark ? '#90929b' : '#6b6d75'
        const border = dark ? '#383a42' : '#d8dae0'
        const surface = dark ? '#202227' : '#ffffff'
        const background = dark ? '#16171a' : '#f6f7f9'
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          fontFamily: getComputedStyle(container).fontFamily,
          theme: 'base',
          flowchart: { nodeSpacing: 24, rankSpacing: 32, padding: 16, curve: 'monotoneX' },
          themeVariables: {
            darkMode: dark,
            fontSize: '14px',
            background,
            primaryColor: surface,
            primaryTextColor: foreground,
            primaryBorderColor: border,
            secondaryColor: surface,
            secondaryTextColor: foreground,
            secondaryBorderColor: border,
            tertiaryColor: background,
            tertiaryTextColor: foreground,
            tertiaryBorderColor: border,
            lineColor: muted,
            textColor: foreground,
            mainBkg: surface,
            nodeBorder: border,
            clusterBkg: background,
            clusterBorder: border,
            edgeLabelBackground: background,
          },
        })

        const result = await mermaid.render(id, chart.replaceAll('\\n', '\n'))

        if (controller.signal.aborted) return
        const document = new DOMParser().parseFromString(result.svg, 'image/svg+xml')
        const width = Number(document.documentElement.getAttribute('viewBox')?.split(/\s+/)[2])
        setNaturalWidth(Number.isFinite(width) && width > 0 ? width : undefined)
        Object.assign(document.documentElement.style, { width: '100%', maxWidth: 'none', height: 'auto' })
        bindFunctionsRef.current = result.bindFunctions
        setSvg(document.documentElement.outerHTML)
      } catch (error) {
        console.error('Error while rendering mermaid', error)
      }
    }

    renderChart().catch(console.error)
    return () => {
      controller.abort()
    }
  }, [chart, id, resolvedTheme])

  useEffect(() => {
    if (containerRef.current && svg) bindFunctionsRef.current?.(containerRef.current)
  }, [svg])

  return (
    <div className="not-prose my-5 overflow-hidden rounded-lg border border-(--separator) bg-(--code)" data-mermaid>
      <div className="flex h-9 items-center justify-between gap-2 border-b border-(--separator) bg-docs-panel-head pr-1.5 pl-3 text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-docs-accent" />
          <span>{t('diagram')}</span>
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground hover:text-foreground"
            aria-label={t('zoom-out')}
            title={t('zoom-out')}
            disabled={zoom <= 0.5}
            onClick={() => setZoom((value) => Math.max(0.5, value - 0.25))}
          >
            <Minus className="size-3.5" />
          </Button>
          <output className="w-11 text-center font-mono text-[11px] tabular-nums" aria-live="polite">
            {Math.round(zoom * 100)}%
          </output>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground hover:text-foreground"
            aria-label={t('zoom-in')}
            title={t('zoom-in')}
            disabled={zoom >= 3}
            onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
          >
            <Plus className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="ml-0.5 size-7 text-muted-foreground hover:text-foreground"
            aria-label={t('reset-zoom')}
            title={t('reset-zoom')}
            disabled={zoom === 1}
            onClick={() => setZoom(1)}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>
      <div
        className="max-h-[70vh] overflow-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        tabIndex={0}
        role="region"
        aria-label={t('diagram')}
      >
        <div
          ref={containerRef}
          className="mx-auto [&>svg]:h-auto [&>svg]:w-full [&>svg]:max-w-none"
          style={{ width: `${zoom * 100}%`, maxWidth: naturalWidth ? naturalWidth * zoom : undefined }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>
  )
}
