'use client'

import type { ILanguagePack } from '@univerjs/core'
import type { FUniver } from '@univerjs/core/facade'
import type { Theme } from '@univerjs/themes'
import { UniverLicensePlugin } from '@univerjs-pro/license'
import { LocaleType, mergeLocales, ThemeService, Univer } from '@univerjs/core'
import DesignEnUS from '@univerjs/design/locale/en-US'
import { UniverDocsPlugin } from '@univerjs/docs'
import { UniverDocsMobileUIPlugin, UniverDocsUIPlugin } from '@univerjs/docs-ui'
import DocsUIEnUS from '@univerjs/docs-ui/locale/en-US'
import { UniverDrawingPlugin } from '@univerjs/drawing'
import { UniverDrawingMobileUIPlugin, UniverDrawingUIPlugin } from '@univerjs/drawing-ui'
import DrawingUIEnUS from '@univerjs/drawing-ui/locale/en-US'
import {
  CanvasColorService,
  DumbCanvasColorService,
  ICanvasColorService,
  UniverRenderEnginePlugin,
} from '@univerjs/engine-render'
import { defaultTheme } from '@univerjs/themes'
import { UniverMobileUIPlugin, UniverUIPlugin } from '@univerjs/ui'
import UIEnUS from '@univerjs/ui/locale/en-US'
import { AnimatePresence, motion } from 'motion/react'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'
import Spinner from '@/components/animata/spinner'
import { clsx } from '@/lib/clsx'
import { darkColors, palette } from './workshop'
import '@univerjs/design/lib/index.css'
import '@univerjs/ui/lib/index.css'
import '@univerjs/docs-ui/lib/index.css'
import '@univerjs/drawing-ui/lib/index.css'
import '@univerjs/ui/facade'
import '@univerjs/docs-ui/facade'

const demoTheme = {
  ...defaultTheme,
  primary: {
    ...defaultTheme.primary,
    50: palette.wash,
    100: palette.tint,
    200: palette.bar,
    300: palette.outline,
    400: '#818186',
    500: palette.line,
    600: palette.emphasis,
    700: '#262628',
    800: palette.ink,
    900: '#101012',
  },
  gray: {
    ...defaultTheme.gray,
    50: palette.wash,
    100: '#F0F0F1',
    200: palette.edge,
    500: palette.muted,
    900: palette.ink,
  },
}

// Only remap colors used by the examples. Let Univer resolve theme tokens and other user colors.
class WorkshopColors extends CanvasColorService {
  constructor(private readonly theme: ThemeService) {
    super(theme)
  }

  override getRenderColor(color: string) {
    if (this.theme.darkMode) {
      const dark = darkColors.get(color.toUpperCase())
      if (dark) return dark
    }
    return super.getRenderColor(color)
  }
}

export interface IEditorProps {
  theme?: Theme
  darkMode?: boolean
}

export interface IUniverCanvasProps extends IEditorProps {
  pdf?: boolean
  initialize: (
    univer: Univer,
    options: { container: HTMLElement; mobile: boolean },
  ) => {
    api: FUniver
    onRendered?: () => void | Promise<void>
  }
  locales?: ILanguagePack
}

export function UniverCanvas({ initialize, locales, pdf = false, theme = demoTheme, darkMode }: IUniverCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [steady, setSteady] = useState(false)
  const [error, setError] = useState<Error>()
  const { resolvedTheme } = useTheme()

  const apiRef = useRef<FUniver | null>(null)
  const dark = darkMode ?? resolvedTheme === 'dark'
  const themeReady = darkMode !== undefined || Boolean(resolvedTheme)
  const latestTheme = useRef(theme)
  const latestDark = useRef(dark)

  useEffect(() => {
    latestTheme.current = theme
    apiRef.current?.setTheme(theme)
  }, [theme])

  useEffect(() => {
    latestDark.current = dark
    apiRef.current?.toggleDarkMode(dark)
  }, [dark])

  useEffect(() => {
    if (!themeReady || !containerRef.current) return
    const container = containerRef.current
    const controller = new AbortController()
    setSteady(false)
    let univer: Univer | undefined

    function reportError(cause: unknown) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause : new Error(String(cause)))
    }

    // Univer owns a React root. Finish the parent commit before mounting or disposing it.
    queueMicrotask(() => {
      if (controller.signal.aborted) return
      try {
        univer = new Univer({
          darkMode: latestDark.current,
          theme: latestTheme.current,
          locale: LocaleType.EN_US,
          locales: {
            [LocaleType.EN_US]: mergeLocales(DesignEnUS, UIEnUS, DocsUIEnUS, DrawingUIEnUS, locales ?? {}),
          },
        })

        class WorkshopRenderPlugin extends UniverRenderEnginePlugin {
          override onStarting() {
            super.onStarting()
            // PDF text and page graphics are separate layers. Keep both in paper colors until compositing.
            this._injector.replace([
              ICanvasColorService,
              {
                useFactory: () =>
                  pdf ? new DumbCanvasColorService() : new WorkshopColors(this._injector.get(ThemeService)),
              },
            ])
          }
        }
        // Choose one UI stack per session so rotating a phone preserves the open document.
        const mobile = window.matchMedia('(width < 820px), (pointer: coarse) and (hover: none)').matches
        univer.registerPlugin(WorkshopRenderPlugin)
        if (mobile) univer.registerPlugin(UniverMobileUIPlugin, { container })
        else univer.registerPlugin(UniverUIPlugin, { container, ribbonType: 'grid' })
        univer.registerPlugin(UniverDocsPlugin)
        univer.registerPlugin(mobile ? UniverDocsMobileUIPlugin : UniverDocsUIPlugin)
        univer.registerPlugin(UniverDrawingPlugin)
        univer.registerPlugin(mobile ? UniverDrawingMobileUIPlugin : UniverDrawingUIPlugin)
        univer.registerPlugin(UniverLicensePlugin, { license: process.env.NEXT_PUBLIC_UNIVER_LICENSE })
        const { api, onRendered } = initialize(univer, { container, mobile })
        apiRef.current = api
        api.addEvent(api.Event.LifeCycleChanged, async (event) => {
          if (event.stage !== api.Enum.LifecycleStages.Rendered) return
          try {
            await onRendered?.()
            if (!controller.signal.aborted) setSteady(true)
          } catch (cause) {
            reportError(cause)
          }
        })
      } catch (cause) {
        reportError(cause)
      }
    })

    return () => {
      apiRef.current = null
      controller.abort()
      queueMicrotask(() => univer?.dispose())
    }
  }, [initialize, locales, pdf, themeReady])

  if (error) throw error

  return (
    <div className="relative size-full" aria-busy={!steady}>
      <AnimatePresence>
        {!steady && (
          <motion.div
            className="pointer-events-auto absolute inset-0 z-10 flex size-full items-center justify-center bg-background"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Spinner />
          </motion.div>
        )}
      </AnimatePresence>
      <div
        className={clsx(
          'relative z-1 size-full transition-opacity duration-200',
          steady ? 'opacity-100' : 'opacity-35',
        )}
      >
        <div
          ref={containerRef}
          className={clsx(
            'home-univer-demo h-full [&_header.univer-w-screen]:w-full! [&_header.univer-w-screen]:min-w-0!',
            pdf &&
              dark &&
              '[&_[data-pdf-display-page-id],&_[data-pdf-organizer-page-id]_canvas,&:has([data-pdf-scroll-container])_aside_canvas]:filter-[invert(93%)_hue-rotate(180deg)_brightness(1.09)]',
          )}
        />
      </div>
    </div>
  )
}
