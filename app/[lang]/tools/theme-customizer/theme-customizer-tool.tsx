'use client'

import type { Theme } from '@univerjs/themes'
import {
  darkBlueTheme,
  defaultTheme,
  greenTheme,
  orangeTheme,
  purpleTheme,
  redTheme,
  yellowTheme,
} from '@univerjs/themes'
import { ChevronDownIcon, MoonIcon, RotateCcwIcon, SunIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import type { Product } from '@/components/site/office-links'
import Spinner from '@/components/animata/spinner'
import { ColorPickerPopover } from '@/components/color-picker-popover'
import { productIds, products } from '@/components/site/office-links'
import { CodePreview } from '@/components/tools/code-preview'
import { FileActions } from '@/components/tools/file-actions'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { UniverIcon } from '@/components/univer-icon'
import { editors } from '@/components/univer/editors'

const RealUniverPreview = dynamic(() => import('./real-univer-preview').then((module) => module.RealUniverPreview), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center" aria-busy="true">
      <Spinner />
    </div>
  ),
})

function ThemePreview({ kind, theme, darkMode }: { kind: Product; theme: Theme; darkMode: boolean }) {
  // Sheets and Docs can use the same lightweight SDK setup as the snapshot inspector.
  if (kind === 'sheets' || kind === 'docs') return <RealUniverPreview kind={kind} theme={theme} darkMode={darkMode} />
  const Editor = editors[kind]
  return <Editor theme={theme} darkMode={darkMode} />
}

type ShadeKey = '50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900'
type GrayShadeKey = '0' | ShadeKey | '1000'
type ScaleKey =
  | 'primary'
  | 'gray'
  | 'blue'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'jiqing'
  | 'indigo'
  | 'purple'
  | 'pink'
type LoopKey = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12'
type HighlightKey = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | '13' | '14' | '15' | '16'

type ThemeWithTokens = Theme & {
  highlight: {
    background: Record<
      HighlightKey,
      {
        color: string
        alpha: number
      }
    >
  }
}

type PresetKey = 'default' | 'dark-blue' | 'green' | 'orange' | 'purple' | 'red' | 'yellow'

const scaleKeys: ScaleKey[] = [
  'primary',
  'gray',
  'blue',
  'red',
  'orange',
  'yellow',
  'green',
  'jiqing',
  'indigo',
  'purple',
  'pink',
]
const shadeKeys: ShadeKey[] = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900']
const grayShadeKeys: GrayShadeKey[] = ['0', ...shadeKeys, '1000']
const loopKeys: LoopKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const highlightKeys: HighlightKey[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
]

const fallbackHighlight: ThemeWithTokens['highlight'] = {
  background: {
    1: { color: 'purple.500', alpha: 0.3 },
    2: { color: 'red.500', alpha: 0.3 },
    3: { color: 'orange.400', alpha: 0.3 },
    4: { color: 'green.400', alpha: 0.3 },
    5: { color: 'blue.500', alpha: 0.3 },
    6: { color: 'primary.500', alpha: 0.3 },
    7: { color: 'pink.500', alpha: 0.3 },
    8: { color: 'gray.400', alpha: 0.3 },
    9: { color: 'purple.500', alpha: 0.15 },
    10: { color: 'red.500', alpha: 0.15 },
    11: { color: 'orange.400', alpha: 0.15 },
    12: { color: 'green.400', alpha: 0.15 },
    13: { color: 'blue.500', alpha: 0.15 },
    14: { color: 'primary.500', alpha: 0.15 },
    15: { color: 'pink.500', alpha: 0.15 },
    16: { color: 'gray.400', alpha: 0.15 },
  },
}

function cloneTheme(theme: ThemeWithTokens): ThemeWithTokens {
  return JSON.parse(JSON.stringify(theme)) as ThemeWithTokens
}

function normalizeTheme(theme: Theme): ThemeWithTokens {
  const source = theme as ThemeWithTokens

  return {
    ...cloneTheme({
      ...(theme as ThemeWithTokens),
      highlight: source.highlight ?? fallbackHighlight,
    }),
  }
}

const presets: Array<{
  key: PresetKey
  theme: ThemeWithTokens
}> = [
  {
    key: 'default',
    theme: normalizeTheme(defaultTheme),
  },
  {
    key: 'dark-blue',
    theme: normalizeTheme(darkBlueTheme),
  },
  {
    key: 'green',
    theme: normalizeTheme(greenTheme),
  },
  {
    key: 'orange',
    theme: normalizeTheme(orangeTheme),
  },
  {
    key: 'purple',
    theme: normalizeTheme(purpleTheme),
  },
  {
    key: 'red',
    theme: normalizeTheme(redTheme),
  },
  {
    key: 'yellow',
    theme: normalizeTheme(yellowTheme),
  },
]

function resolveColor(theme: ThemeWithTokens, value: string) {
  const [scaleName, shade] = value.split('.')
  const scale = scaleKeys.find((key) => key === scaleName)

  if (scale && shade) {
    const scaleValues = theme[scale] as unknown as Record<string, string>
    return scaleValues[shade] ?? value
  }

  return value
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '')

  if (!/^[0-9a-f]{6}$/i.test(normalized)) {
    return { r: 70, g: 106, b: 247 }
  }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  }
}

function alphaColor(theme: ThemeWithTokens, value: { color: string; alpha: number }) {
  const { r, g, b } = hexToRgb(resolveColor(theme, value.color))
  return `rgba(${r}, ${g}, ${b}, ${value.alpha})`
}

function updateScaleColor(
  theme: ThemeWithTokens,
  scale: ScaleKey,
  shade: GrayShadeKey,
  value: string,
): ThemeWithTokens {
  return {
    ...theme,
    [scale]: {
      ...theme[scale],
      [shade]: value,
    },
  }
}

function updateLoopColor(theme: ThemeWithTokens, key: LoopKey, value: string): ThemeWithTokens {
  return {
    ...theme,
    'loop-color': {
      ...theme['loop-color'],
      [key]: value,
    },
  }
}

function updateHighlight(
  theme: ThemeWithTokens,
  key: HighlightKey,
  value: { color?: string; alpha?: number },
): ThemeWithTokens {
  return {
    ...theme,
    highlight: {
      background: {
        ...theme.highlight.background,
        [key]: {
          ...theme.highlight.background[key],
          ...value,
        },
      },
    },
  }
}

function createThemePatch(baseTheme: ThemeWithTokens, theme: ThemeWithTokens) {
  const patch: Record<string, unknown> = {}

  for (const scale of scaleKeys) {
    const scalePatch: Record<string, string> = {}
    const scaleShadeKeys = scale === 'gray' ? grayShadeKeys : shadeKeys
    const baseScale = baseTheme[scale] as unknown as Record<string, string>
    const currentScale = theme[scale] as unknown as Record<string, string>

    for (const shade of scaleShadeKeys) {
      if (currentScale[shade] !== baseScale[shade]) {
        scalePatch[shade] = currentScale[shade]
      }
    }

    if (Object.keys(scalePatch).length > 0) {
      patch[scale] = scalePatch
    }
  }

  const loopPatch: Partial<Record<LoopKey, string>> = {}
  for (const key of loopKeys) {
    if (theme['loop-color'][key] !== baseTheme['loop-color'][key]) {
      loopPatch[key] = theme['loop-color'][key]
    }
  }

  if (Object.keys(loopPatch).length > 0) {
    patch['loop-color'] = loopPatch
  }

  if (JSON.stringify(theme.highlight) !== JSON.stringify(baseTheme.highlight)) {
    patch.highlight = theme.highlight
  }

  return patch
}

function createCssTokens(theme: ThemeWithTokens) {
  const rows: Array<{ name: string; value: string; color: string }> = []

  for (const scale of scaleKeys) {
    const scaleShadeKeys = scale === 'gray' ? grayShadeKeys : shadeKeys
    const currentScale = theme[scale] as unknown as Record<string, string>

    for (const shade of scaleShadeKeys) {
      rows.push({
        name: `--univer-${scale}-${shade}`,
        value: currentScale[shade],
        color: currentScale[shade],
      })
    }
  }

  for (const key of loopKeys) {
    rows.push({
      name: `--univer-loop-color-${key}`,
      value: theme['loop-color'][key],
      color: resolveColor(theme, theme['loop-color'][key]),
    })
  }

  for (const key of highlightKeys) {
    rows.push({
      name: `--univer-highlight-bg-${key}`,
      value: `${theme.highlight.background[key].color} / ${theme.highlight.background[key].alpha}`,
      color: alphaColor(theme, theme.highlight.background[key]),
    })
  }

  return rows
}

function ThemeColorSelect({
  label,
  theme,
  value,
  onValueChange,
}: {
  label: string
  theme: ThemeWithTokens
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={(color) => color && onValueChange(color)}>
      <SelectTrigger aria-label={label} size="sm" className="w-full min-w-0 gap-1 px-2 font-mono text-xs shadow-none">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-sm border"
          style={{ backgroundColor: resolveColor(theme, value) }}
        />
        <SelectValue className="min-w-0 flex-1">{value}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {scaleKeys.flatMap((scale) =>
          (scale === 'gray' ? grayShadeKeys : shadeKeys).map((shade) => {
            const color = `${scale}.${shade}`
            return (
              <SelectItem key={color} value={color} className="font-mono text-xs">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-sm border"
                  style={{ backgroundColor: resolveColor(theme, color) }}
                />
                {color}
              </SelectItem>
            )
          }),
        )}
      </SelectContent>
    </Select>
  )
}

function TokenRow({ color, name, value }: { color?: string; name: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2 border-b py-1.5 font-mono text-xs">
      <dt className="flex min-w-0 items-center gap-1.5">
        {color ? <span className="size-3 shrink-0 rounded-sm border" style={{ backgroundColor: color }} /> : null}
        <span className="truncate" title={name}>
          {name}
        </span>
      </dt>
      <dd className="shrink-0 text-muted-foreground">{value}</dd>
    </div>
  )
}

export function ThemeCustomizerTool() {
  const t = useTranslations()
  const [presetKey, setPresetKey] = useState<PresetKey>('default')
  const [theme, setTheme] = useState(() => cloneTheme(presets[0].theme))
  const [darkMode, setDarkMode] = useState(false)
  const [showCode, setShowCode] = useState(true)
  const [output, setOutput] = useState<'typescript' | 'json' | 'css'>('typescript')
  const [jsonDraft, setJsonDraft] = useState(() => JSON.stringify(presets[0].theme, null, 2))
  const [jsonError, setJsonError] = useState<string | null>(null)

  const activePreset = presets.find((preset) => preset.key === presetKey) ?? presets[0]
  const patch = useMemo(() => createThemePatch(activePreset.theme, theme), [activePreset.theme, theme])
  const tokenRows = useMemo(() => createCssTokens(theme), [theme])
  const outputCode = useMemo(() => {
    if (output === 'json') return JSON.stringify(patch, null, 2)
    if (output === 'css') return `:root {\n${tokenRows.map((row) => `  ${row.name}: ${row.color};`).join('\n')}\n}`
    return `const customTheme = ${JSON.stringify(theme, null, 2)}`
  }, [output, theme, patch, tokenRows])

  function applyTheme(nextTheme: ThemeWithTokens) {
    setTheme(nextTheme)
    setJsonDraft(JSON.stringify(nextTheme, null, 2))
    setJsonError(null)
  }

  function applyPreset(nextPresetKey: PresetKey) {
    const nextPreset = presets.find((preset) => preset.key === nextPresetKey)
    if (!nextPreset) return

    setPresetKey(nextPreset.key)
    applyTheme(cloneTheme(nextPreset.theme))
  }

  function applyJson() {
    try {
      const parsed = JSON.parse(jsonDraft) as Theme
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setJsonError(t('theme-customizer.json-object-required'))
        return
      }
      const next = normalizeTheme(parsed)
      for (const scale of scaleKeys) {
        for (const shade of scale === 'gray' ? grayShadeKeys : shadeKeys) {
          const value = (next[scale] as Record<string, string> | undefined)?.[shade]
          if (typeof value !== 'string' || !/^#[a-f0-9]{6}$/i.test(value)) {
            setJsonError(`${scale}.${shade} · ${t('theme-customizer.invalid-hex')}`)
            return
          }
        }
      }
      if (
        loopKeys.some((key) => typeof next['loop-color']?.[key] !== 'string') ||
        highlightKeys.some((key) => {
          const item = next.highlight.background?.[key]
          return typeof item?.color !== 'string' || !Number.isFinite(item.alpha)
        })
      ) {
        setJsonError(t('theme-customizer.invalid-tokens'))
        return
      }
      applyTheme(next)
    } catch {
      setJsonError(t('theme-customizer.json-parse-failed'))
    }
  }

  return (
    <div className="tool-split [--settings-width:22.5rem] @min-[52rem]/tools:grid-rows-[minmax(0,1fr)_auto]">
      <section
        className="flex tool-settings flex-col @min-[52rem]/tools:row-span-2"
        aria-label={t('theme-customizer.appearance')}
      >
        <div className="border-b px-3 pt-1 pb-2">
          <div className="mb-1 flex min-h-8 items-center justify-between gap-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <h2 className="font-semibold">{t('theme-customizer.presets')}</h2>
              <span className="text-xs text-muted-foreground">{t(`theme-customizer.preset.${presetKey}`)}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="-mr-1 size-8 text-muted-foreground"
              aria-label={t('theme-customizer.reset-default')}
              title={t('theme-customizer.reset-default')}
              onClick={() => applyPreset('default')}
            >
              <RotateCcwIcon />
            </Button>
          </div>
          <div className="flex justify-between gap-1">
            {presets.map((preset) => (
              <button
                aria-pressed={preset.key === presetKey}
                aria-label={t(`theme-customizer.preset.${preset.key}`)}
                title={t(`theme-customizer.preset.${preset.key}`)}
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-transparent transition-colors hover:border-(--drawing)/50 focus-visible:outline-2 aria-pressed:border-(--ink)"
                key={preset.key}
                type="button"
                onClick={() => applyPreset(preset.key)}
              >
                <span className="size-6 rounded-full" style={{ backgroundColor: preset.theme.primary[500] }} />
              </button>
            ))}
          </div>
        </div>
        <Tabs className="min-h-0 min-w-0 flex-1 gap-0" defaultValue="palette">
          <div className="tool-toolbar">
            <TabsList className="tool-tabs" aria-label={t('theme-customizer.appearance')}>
              <TabsTrigger value="palette">{t('theme-customizer.palette')}</TabsTrigger>
              <TabsTrigger value="tokens">{t('theme-customizer.design-tokens')}</TabsTrigger>
              <TabsTrigger value="json">{t('theme-customizer.json')}</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="palette" className="grid content-start gap-1.5 p-3 @min-[52rem]/tools:overflow-y-auto">
            {scaleKeys.map((scale) => (
              <div
                key={scale}
                className="grid grid-cols-[3.6rem_minmax(0,1fr)] items-start gap-2 max-[380px]:grid-cols-1 max-[380px]:gap-1"
              >
                <p className="pt-1 text-xs font-medium capitalize">{scale}</p>
                <div className={scale === 'gray' ? 'grid grid-cols-12 gap-0.5' : 'grid grid-cols-10 gap-0.5'}>
                  {(scale === 'gray' ? grayShadeKeys : shadeKeys).map((shade) => (
                    <div className="grid min-w-0 gap-0.5" key={shade}>
                      <ColorPickerPopover
                        ariaLabel={t('theme-customizer.choose-color', { label: `${scale} ${shade}` })}
                        className="h-6 w-full rounded-[3px] border-black/5 shadow-none transition-transform hover:z-1 motion-safe:hover:scale-110 dark:border-white/15"
                        value={(theme[scale] as unknown as Record<GrayShadeKey, string>)[shade]}
                        onValueChange={(value) => applyTheme(updateScaleColor(theme, scale, shade, value))}
                      />
                      <span className="text-center font-mono text-[9px] leading-3 tracking-tight text-muted-foreground">
                        {shade}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>
          <TabsContent className="min-h-0 overflow-auto p-3 @max-[52rem]/tools:max-h-120" value="tokens">
            <div className="space-y-4">
              <div className="grid gap-4">
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-sm font-medium">{t('theme-customizer.loop-colors')}</legend>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {loopKeys.map((key) => (
                      <div className="flex min-w-0 items-center gap-2" key={key}>
                        <span className="w-4 shrink-0 text-right font-mono text-xs text-muted-foreground">{key}</span>
                        <ThemeColorSelect
                          label={`${t('theme-customizer.loop-colors')} ${key}`}
                          theme={theme}
                          value={theme['loop-color'][key]}
                          onValueChange={(value) => applyTheme(updateLoopColor(theme, key, value))}
                        />
                      </div>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-sm font-medium">{t('theme-customizer.highlights')}</legend>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                    {highlightKeys.map((key) => (
                      <div className="flex min-w-0 items-start gap-2" key={key}>
                        <span className="w-4 shrink-0 pt-2 text-right font-mono text-xs text-muted-foreground">
                          {key}
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <ThemeColorSelect
                            label={`${t('theme-customizer.highlights')} ${key}`}
                            theme={theme}
                            value={theme.highlight.background[key].color}
                            onValueChange={(value) => applyTheme(updateHighlight(theme, key, { color: value }))}
                          />
                          <div className="flex items-center gap-2">
                            <Slider
                              aria-label={`${t('theme-customizer.highlights')} ${key} · ${t('tools.watermark.opacity')}`}
                              min={0.05}
                              max={0.5}
                              step={0.01}
                              value={theme.highlight.background[key].alpha}
                              onValueChange={(value) => applyTheme(updateHighlight(theme, key, { alpha: value }))}
                            />
                            <span className="text-[10px] leading-3 text-muted-foreground tabular-nums">
                              {Math.round(theme.highlight.background[key].alpha * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </fieldset>
              </div>
              <dl className="grid gap-x-6">
                {tokenRows.map((row) => (
                  <TokenRow color={row.color} key={row.name} name={row.name} value={row.value} />
                ))}
              </dl>
            </div>
          </TabsContent>

          <TabsContent className="flex min-h-0 min-w-0 flex-col gap-2 p-3" value="json">
            <div className="flex flex-wrap justify-between gap-2">
              <Button size="sm" onClick={applyJson}>
                {t('theme-customizer.apply')}
              </Button>
              <FileActions content={jsonDraft} name="theme.json" />
            </div>
            <Textarea
              aria-label={t('theme-customizer.theme-json')}
              aria-invalid={Boolean(jsonError)}
              className="field-sizing-fixed h-96 flex-1 resize-y p-2 font-mono text-xs leading-5 shadow-none @max-[52rem]/tools:flex-none @min-[52rem]/tools:resize-none"
              spellCheck={false}
              value={jsonDraft}
              onChange={(event) => {
                setJsonDraft(event.target.value)
                setJsonError(null)
              }}
            />
            {jsonError && (
              <p role="alert" className="text-xs text-destructive">
                {jsonError}
              </p>
            )}
          </TabsContent>
        </Tabs>
      </section>
      <Tabs
        defaultValue="sheets"
        className="@container/preview min-h-0 min-w-0 gap-0 border-b @max-[52rem]/tools:order-first"
      >
        <div className="tool-toolbar">
          <TabsList className="tool-tabs @max-[36rem]/preview:gap-x-1!" aria-label={t('theme-customizer.live-preview')}>
            {productIds.map((id) => (
              <TabsTrigger
                key={id}
                value={id}
                title={products[id].label}
                className="@max-[36rem]/preview:h-10! @max-[36rem]/preview:w-10 @max-[36rem]/preview:flex-col @max-[36rem]/preview:gap-0.5 @max-[23rem]/preview:size-8!"
              >
                <UniverIcon name={products[id].icon} aria-hidden="true" />
                <span className="@max-[36rem]/preview:text-[0.65rem] @max-[36rem]/preview:leading-3 @max-[23rem]/preview:sr-only">
                  {products[id].label}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          <div
            role="group"
            aria-label={t('theme-customizer.mode')}
            className="flex rounded-md border bg-(--paper) p-0.5"
          >
            {([false, true] as const).map((dark) => (
              <button
                key={String(dark)}
                type="button"
                title={dark ? t('theme-customizer.dark') : t('theme-customizer.light')}
                aria-label={dark ? t('theme-customizer.dark') : t('theme-customizer.light')}
                aria-pressed={darkMode === dark}
                className="grid h-7 w-8 cursor-pointer place-items-center rounded-sm text-muted-foreground transition-colors hover:text-(--ink) focus-visible:outline-2 aria-pressed:bg-(--ink) aria-pressed:text-(--paper)"
                onClick={() => setDarkMode(dark)}
              >
                {dark ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
              </button>
            ))}
          </div>
        </div>
        {productIds.map((kind) => (
          <TabsContent key={kind} value={kind} className="min-h-0 overflow-hidden">
            <div className="h-80 bg-background @min-[52rem]/tools:h-full" data-univer-preview-kind={kind}>
              <ThemePreview kind={kind} theme={theme} darkMode={darkMode} />
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <Tabs
        className="min-w-0 gap-0"
        value={output}
        onValueChange={(value) => {
          setOutput(value as typeof output)
          setShowCode(true)
        }}
      >
        <div className="tool-toolbar">
          <TabsList className="tool-tabs" aria-label={t('theme-customizer.export')}>
            <TabsTrigger value="typescript">TypeScript</TabsTrigger>
            <TabsTrigger value="json">{t('theme-customizer.patch')}</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
          </TabsList>
          <div className="flex max-w-full items-center gap-1">
            <FileActions
              key={output}
              content={outputCode}
              name={output === 'json' ? 'patch.json' : output === 'css' ? 'theme.css' : 'theme.ts'}
            />
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              aria-label={t(showCode ? 'common.collapse-code' : 'common.expand-code')}
              title={t(showCode ? 'common.collapse-code' : 'common.expand-code')}
              aria-expanded={showCode}
              aria-controls="theme-output"
              onClick={() => setShowCode(!showCode)}
            >
              <ChevronDownIcon className={showCode ? '' : 'rotate-180'} />
            </Button>
          </div>
        </div>
        <TabsContent value={output} key={output} className="min-w-0">
          <div id="theme-output" hidden={!showCode}>
            <CodePreview
              className="h-48 @min-[52rem]/tools:h-[clamp(7rem,18dvh,16rem)]"
              code={outputCode}
              label={t('theme-customizer.export')}
              language={output}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
