'use client'

import { ArrowUpRightIcon, EyeIcon, RotateCcwIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { IWatermarkSettings, WatermarkKind, WatermarkOutput } from '@/lib/tools/watermark-generator'
import { ColorPickerPopover } from '@/components/color-picker-popover'
import { CodePreview } from '@/components/tools/code-preview'
import { FileActions } from '@/components/tools/file-actions'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Link } from '@/i18n/navigation'
import { DEFAULT_WATERMARK_SETTINGS, generateWatermarkCode } from '@/lib/tools/watermark-generator'

const WatermarkPreview = dynamic(() => import('./watermark-preview').then((module) => module.WatermarkPreview), {
  ssr: false,
  loading: () => (
    <div aria-busy="true" className="h-[min(22svh,14rem)] animate-pulse bg-(--wash) @min-[52rem]/tools:flex-1" />
  ),
})

export function WatermarkGeneratorTool() {
  const t = useTranslations('tools.watermark')
  const tools = useTranslations('tools')
  const [kind, setKind] = useState<WatermarkKind>('text')
  const [settings, setSettings] = useState<IWatermarkSettings>(() => structuredClone(DEFAULT_WATERMARK_SETTINGS))
  const [output, setOutput] = useState<WatermarkOutput>('preset')
  const [userName, setUserName] = useState('Alex Chen')
  const [loadedImage, setLoadedImage] = useState<{ url: string; image: HTMLImageElement | null }>({
    url: '',
    image: null,
  })
  const [uploadError, setUploadError] = useState(false)
  const uploadRevision = useRef(0)
  const imageUrl = settings.image.url
  const image = loadedImage.url === imageUrl ? loadedImage.image : null
  const imageFailed = Boolean(imageUrl) && loadedImage.url === imageUrl && !image
  const imagePending = Boolean(imageUrl) && loadedImage.url !== imageUrl
  const canExport = kind !== 'image' || Boolean(image)
  const config = settings[kind]
  const fontKind = kind === 'userInfo' ? 'userInfo' : 'text'
  const font = settings[fontKind]
  const code = generateWatermarkCode(kind, settings, output)
  const json = generateWatermarkCode(kind, settings, 'json')

  useEffect(() => {
    if (!imageUrl) return
    const nextImage = new Image()
    const controller = new AbortController()
    nextImage.addEventListener(
      'load',
      () => {
        if (!nextImage.naturalWidth || !nextImage.naturalHeight) {
          setLoadedImage({ url: imageUrl, image: null })
          return
        }
        const originRatio = nextImage.naturalWidth / nextImage.naturalHeight
        setLoadedImage({ url: imageUrl, image: nextImage })
        setSettings((current) => ({
          ...current,
          image: {
            ...current.image,
            originRatio,
            height: current.image.maintainAspectRatio ? current.image.width / originRatio : current.image.height,
          },
        }))
      },
      { signal: controller.signal },
    )
    nextImage.addEventListener('error', () => setLoadedImage({ url: imageUrl, image: null }), {
      signal: controller.signal,
    })
    nextImage.src = imageUrl
    return () => controller.abort()
  }, [imageUrl])

  function update<T extends WatermarkKind>(type: T, patch: Partial<IWatermarkSettings[T]>) {
    setSettings((current) => ({ ...current, [type]: { ...current[type], ...patch } }))
  }

  function resizeImage(dimension: 'width' | 'height', value: number) {
    if (!Number.isFinite(value) || value < 1) return
    const imageSettings = settings.image
    update('image', {
      [dimension]: value,
      ...(imageSettings.maintainAspectRatio
        ? dimension === 'width'
          ? { height: value / imageSettings.originRatio }
          : { width: value * imageSettings.originRatio }
        : {}),
    })
  }

  function upload(file?: File) {
    const revision = ++uploadRevision.current
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/bmp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setUploadError(true)
      return
    }
    setUploadError(false)
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (revision === uploadRevision.current && typeof reader.result === 'string')
        update('image', { url: reader.result })
    })
    reader.addEventListener('error', () => {
      if (revision === uploadRevision.current) setUploadError(true)
    })
    reader.readAsDataURL(file)
  }

  function reset() {
    uploadRevision.current++
    setSettings(structuredClone(DEFAULT_WATERMARK_SETTINGS))
    setUserName('Alex Chen')
    setUploadError(false)
  }

  return (
    <div className="tool-split">
      <section
        aria-label={t('settings')}
        className="tool-settings @max-[52rem]/tools:[&_*]:scroll-mt-[calc(22svh+8rem)]"
      >
        <div className="tool-toolbar">
          <h2 className="font-semibold">{t('settings')}</h2>
          <Button variant="ghost" size="sm" className="-mr-2 text-muted-foreground" onClick={reset}>
            <RotateCcwIcon />
            {t('reset')}
          </Button>
        </div>
        <div className="space-y-3 p-3">
          <div className="flex gap-1 rounded-md bg-(--wash) p-1" role="radiogroup" aria-label={t('type')}>
            {(['text', 'image', 'userInfo'] as const).map((type) => (
              <label
                key={type}
                className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center justify-center rounded border border-transparent p-1 text-center text-xs text-balance wrap-anywhere text-muted-foreground hover:text-(--ink) has-checked:border-(--edge) has-checked:bg-(--paper) has-checked:font-medium has-checked:text-(--ink) has-focus-visible:outline-2"
              >
                <input
                  type="radio"
                  name="watermark-type"
                  className="sr-only"
                  value={type}
                  checked={kind === type}
                  onChange={() => {
                    setKind(type)
                    if (type === 'userInfo' && output === 'facade') setOutput('preset')
                  }}
                />
                {t(type)}
              </label>
            ))}
          </div>
          {kind === 'text' && (
            <div className="grid min-w-0 gap-1">
              <label htmlFor="watermark-content" className="text-xs font-medium">
                {t('content')}
              </label>
              <Input
                id="watermark-content"
                value={settings.text.content}
                maxLength={500}
                onChange={(event) => update('text', { content: event.target.value })}
              />
            </div>
          )}

          {kind === 'userInfo' && (
            <div className="space-y-3">
              <p className="text-xs leading-5 text-muted-foreground">{t('user-note')}</p>
              <div className="flex items-center gap-2 text-xs">
                <Checkbox
                  id="watermark-name"
                  checked={settings.userInfo.name}
                  onCheckedChange={(name) => update('userInfo', { name })}
                />
                <label htmlFor="watermark-name">{t('name')}</label>
              </div>
              <div className="grid min-w-0 gap-1">
                <label htmlFor="watermark-user-name" className="text-xs font-medium">
                  {t('sample-name')}
                </label>
                <Input
                  id="watermark-user-name"
                  value={userName}
                  maxLength={100}
                  onChange={(event) => setUserName(event.target.value)}
                />
              </div>
            </div>
          )}

          {kind === 'image' && (
            <div className="space-y-3">
              <div className="grid min-w-0 gap-1">
                <label htmlFor="watermark-url" className="text-xs font-medium">
                  {t('url')}
                </label>
                <Input
                  id="watermark-url"
                  value={imageUrl}
                  placeholder="https://example.com/logo.png"
                  onChange={(event) => {
                    uploadRevision.current++
                    setUploadError(false)
                    update('image', { url: event.target.value })
                  }}
                  aria-invalid={imageFailed}
                />
              </div>
              <div className="grid min-w-0 gap-1">
                <label htmlFor="watermark-upload" className="text-xs font-medium">
                  {t('upload')}
                </label>
                <Input
                  id="watermark-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/bmp"
                  className="text-xs"
                  onChange={(event) => {
                    upload(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
                <p className="text-xs leading-5 text-muted-foreground">{t('upload-note')}</p>
                {uploadError && (
                  <p role="alert" className="text-xs text-destructive">
                    {t('upload-error')}
                  </p>
                )}
                {imageFailed && (
                  <p role="alert" className="text-xs text-destructive">
                    {t('image-error')}
                  </p>
                )}
                {imagePending && (
                  <p role="status" className="text-xs text-muted-foreground">
                    {t('loading')}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['width', 'height'] as const).map((dimension) => (
                  <div key={dimension} className="grid min-w-0 gap-1">
                    <label htmlFor={`watermark-${dimension}`} className="text-xs font-medium">
                      {t(dimension)} (px)
                    </label>
                    <Input
                      id={`watermark-${dimension}`}
                      type="number"
                      min={1}
                      step="any"
                      value={Number(settings.image[dimension].toFixed(2))}
                      onChange={(event) => resizeImage(dimension, event.target.valueAsNumber)}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Checkbox
                  id="watermark-ratio"
                  checked={settings.image.maintainAspectRatio}
                  onCheckedChange={(maintainAspectRatio) =>
                    update('image', {
                      maintainAspectRatio,
                      ...(maintainAspectRatio ? { height: settings.image.width / settings.image.originRatio } : {}),
                    })
                  }
                />
                <label htmlFor="watermark-ratio">{t('keep-ratio')}</label>
              </div>
              {image && (
                <p className="text-xs text-muted-foreground">
                  {t('ratio')}: {settings.image.originRatio.toFixed(3)}
                </p>
              )}
            </div>
          )}

          {kind !== 'image' && (
            <fieldset className="grid gap-2.5 border-t pt-2">
              <legend className="pr-2 font-semibold">{t('font')}</legend>
              <div className="flex items-end gap-3">
                <div className="grid flex-1 gap-1">
                  <label htmlFor="watermark-font-size" className="text-xs">
                    {t('font-size')} (px)
                  </label>
                  <Input
                    id="watermark-font-size"
                    type="number"
                    min={8}
                    max={200}
                    value={font.fontSize}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber
                      if (Number.isFinite(value)) update(fontKind, { fontSize: Math.min(200, Math.max(8, value)) })
                    }}
                  />
                </div>
                <ColorPickerPopover
                  ariaLabel={t('color')}
                  value={font.color}
                  onValueChange={(color) => update(fontKind, { color })}
                  className="size-8"
                />
              </div>
              <div className="flex flex-wrap gap-4">
                {(['bold', 'italic'] as const).map((property) => (
                  <div key={property} className="flex items-center gap-2 text-xs">
                    <Checkbox
                      id={`watermark-${property}`}
                      checked={font[property]}
                      onCheckedChange={(value) => update(fontKind, { [property]: value })}
                    />
                    <label htmlFor={`watermark-${property}`}>{t(property)}</label>
                  </div>
                ))}
              </div>
              <div className="grid min-w-0 gap-1">
                <label id="watermark-direction-label" className="text-xs">
                  {t('direction')}
                </label>
                <Select
                  value={font.direction}
                  onValueChange={(direction) =>
                    direction && update(fontKind, { direction: direction as typeof font.direction })
                  }
                >
                  <SelectTrigger aria-labelledby="watermark-direction-label" className="w-full">
                    <SelectValue>{t(font.direction)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(['ltr', 'rtl', 'inherit'] as const).map((direction) => (
                      <SelectItem key={direction} value={direction}>
                        {t(direction)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </fieldset>
          )}

          <fieldset className="grid gap-3 border-t pt-2">
            <legend className="pr-2 font-semibold">{t('layout')}</legend>
            <div className="flex items-center gap-2 text-xs">
              <Checkbox
                id="watermark-repeat"
                checked={config.repeat}
                onCheckedChange={(repeat) => update(kind, { repeat })}
              />
              <label htmlFor="watermark-repeat">{t('repeat')}</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['x', 'y', 'spacingX', 'spacingY'] as const).map((property) => (
                <div key={property} className="grid min-w-0 gap-1">
                  <label htmlFor={`watermark-${property}`} className="text-xs">
                    {t(property)} (px)
                  </label>
                  <Input
                    id={`watermark-${property}`}
                    type="number"
                    min={0}
                    step={1}
                    value={config[property]}
                    disabled={!config.repeat && (property === 'spacingX' || property === 'spacingY')}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber
                      if (Number.isFinite(value)) update(kind, { [property]: Math.max(0, value) })
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs tabular-nums">
                <span>{t('rotate')}</span>
                <output>{config.rotate}°</output>
              </div>
              <Slider
                aria-label={t('rotate')}
                min={-180}
                max={180}
                step={1}
                value={config.rotate}
                onValueChange={(rotate) => update(kind, { rotate })}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs tabular-nums">
                <span>{t('opacity')}</span>
                <output>{Math.round(config.opacity * 100)}%</output>
              </div>
              <Slider
                aria-label={t('opacity')}
                min={0}
                max={1}
                step={0.01}
                value={config.opacity}
                onValueChange={(opacity) => update(kind, { opacity })}
              />
            </div>
          </fieldset>
        </div>
      </section>
      <div className="flex min-w-0 flex-col @max-[52rem]/tools:contents">
        <section className="tool-watermark-preview" aria-label={t('preview')}>
          <div className="tool-toolbar">
            <h2 className="flex min-h-8 items-center gap-2 font-semibold">
              <EyeIcon className="size-4 text-(--drawing)" aria-hidden="true" />
              {t('preview')}
            </h2>
            <span className="text-xs text-muted-foreground">{t('preview-note')}</span>
          </div>
          {kind === 'image' && !image ? (
            <div className="home-grid relative isolate grid h-[min(22svh,14rem)] place-items-center p-8 text-center text-sm text-pretty text-muted-foreground @min-[52rem]/tools:flex-1">
              {t(imagePending ? 'loading' : 'image-empty')}
            </div>
          ) : (
            <WatermarkPreview kind={kind} settings={settings} image={image} userName={userName} />
          )}
        </section>
        <Tabs
          className="min-w-0 shrink-0 gap-0 @min-[52rem]/tools:border-t"
          value={output}
          onValueChange={(value) => setOutput(value as WatermarkOutput)}
        >
          <div className="tool-toolbar">
            <TabsList className="tool-tabs" aria-label={t('output')}>
              <TabsTrigger value="preset">{tools('preset')}</TabsTrigger>
              <TabsTrigger value="plugin">{tools('plugin')}</TabsTrigger>
              <TabsTrigger value="facade" disabled={kind === 'userInfo'}>
                Facade API
              </TabsTrigger>
              <TabsTrigger value="json">JSON</TabsTrigger>
            </TabsList>
            {canExport && <FileActions key={output} content={code} downloadContent={json} name="watermark.json" />}
          </div>
          <TabsContent key={output} value={output} className="min-w-0">
            {canExport && (
              <>
                {output !== 'json' && (
                  <p className="border-b px-3 py-1.5 text-xs leading-5 text-muted-foreground">
                    {t(output === 'preset' ? 'preset-note' : output === 'facade' ? 'facade-note' : 'plugin-note')}
                  </p>
                )}
                <CodePreview
                  code={code}
                  language={output === 'json' ? 'json' : 'typescript'}
                  label={t('output')}
                  className="h-60 @min-[52rem]/tools:h-[clamp(9rem,26dvh,20rem)]"
                />
              </>
            )}
          </TabsContent>
        </Tabs>
        <div className="flex shrink-0 border-t px-3 py-2">
          <Link
            href="/guides/sheets/features/watermark"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-4 hover:text-(--ink) hover:underline"
          >
            {t('documentation')} <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
