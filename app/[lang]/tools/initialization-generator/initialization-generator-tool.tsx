'use client'

import { SearchIcon, TerminalIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import type { IGeneratorOptions } from '@/lib/tools/initialization-generator'
import type messages from '@/messages/en-US'
import { ProductSketch } from '@/components/home/product-sketch'
import { CodePreview } from '@/components/tools/code-preview'
import { FileActions } from '@/components/tools/file-actions'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  createProjectScript,
  generateProject,
  getDefaultMode,
  getFeatures,
  getFeatureAvailability,
  getProjectRequirements,
  MOBILE_PRODUCTS,
  PRODUCTS,
  SDK_LOCALES,
  SDK_VERSION,
} from '@/lib/tools/initialization-generator'

export function InitializationGeneratorTool() {
  const t = useTranslations('tools')
  const featureText = useTranslations('featureComparison')
  const locale = useLocale()
  const [selection, setSelection] = useState<IGeneratorOptions>({
    product: 'sheets',
    mode: 'preset',
    locale: SDK_LOCALES.includes(locale as IGeneratorOptions['locale'])
      ? (locale as IGeneratorOptions['locale'])
      : 'en-US',
    mobile: false,
    features: [],
    umd: false,
  })
  const [file, setFile] = useState('src/univer.js')
  const [query, setQuery] = useState('')
  const options = useMemo<IGeneratorOptions>(
    () =>
      getDefaultMode(selection.product, selection.mobile) === 'preset' ? selection : { ...selection, mode: 'plugin' },
    [selection],
  )
  const files = useMemo(() => generateProject(options), [options])
  const features = getFeatures(options.product)
  const requirements = getProjectRequirements(options)
  const content = files[file] ?? ''
  const featureLabel = (name: string) => {
    const key = `feature-labels.${name as keyof (typeof messages.tools)['feature-labels']}` as const
    return t.has(key)
      ? t(key)
      : name
          .split('-')
          .map((word) => word[0].toUpperCase() + word.slice(1))
          .join(' ')
  }
  const visibleFeatures = features.filter((feature) =>
    `${featureLabel(feature.label)} ${feature.id} ${feature.plugins.join(' ')}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )

  return (
    <div className="tool-split">
      <section className="flex tool-settings flex-col">
        <div className="tool-toolbar">
          <h2 id="product-label" className="font-semibold">
            {t('product')}
          </h2>
          <span className="text-xs text-muted-foreground">
            {t('version')} <span className="font-mono">{SDK_VERSION}</span>
          </span>
        </div>
        <div className="space-y-3 p-3">
          <div role="radiogroup" aria-labelledby="product-label" className="grid grid-cols-3 gap-1.5">
            {PRODUCTS.map((product) => (
              <label
                key={product}
                data-product={product}
                className="group/product flex cursor-pointer flex-col items-center rounded-md border pt-0.5 pb-1.5 text-xs font-medium transition-colors hover:bg-(--wash) has-checked:border-(--product-color) has-checked:bg-[color-mix(in_srgb,var(--product-color)_5%,var(--paper))] has-checked:text-(--product-color) has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              >
                <input
                  type="radio"
                  name="product"
                  className="sr-only"
                  checked={product === options.product}
                  value={product}
                  onChange={() => {
                    setSelection({
                      ...selection,
                      product,
                      mobile: MOBILE_PRODUCTS.has(product) && options.mobile,
                      features: [],
                    })
                    setQuery('')
                  }}
                />
                <span className="w-10">
                  <ProductSketch product={product} compact />
                </span>
                {product === 'pdfs' ? 'PDF' : product[0].toUpperCase() + product.slice(1)}
              </label>
            ))}
          </div>
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2">
            <label id="mode-label" className="text-xs font-medium">
              {t('mode')}
            </label>
            <Select
              value={options.mode}
              onValueChange={(mode) =>
                mode &&
                setSelection({
                  ...selection,
                  mode: mode as IGeneratorOptions['mode'],
                  mobile: false,
                })
              }
            >
              <SelectTrigger size="sm" aria-labelledby="mode-label" className="w-full">
                <SelectValue>{t(options.mode)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="preset" disabled={!['sheets', 'docs'].includes(options.product)}>
                  {t('preset')}
                </SelectItem>
                <SelectItem value="plugin">{t('plugin')}</SelectItem>
              </SelectContent>
            </Select>
            <label id="locale-label" className="text-xs font-medium">
              {t('language')}
            </label>
            <Select
              value={options.locale}
              onValueChange={(language) =>
                language && setSelection({ ...selection, locale: language as IGeneratorOptions['locale'] })
              }
            >
              <SelectTrigger size="sm" aria-labelledby="locale-label" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SDK_LOCALES.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            {MOBILE_PRODUCTS.has(options.product) && (
              <div className="flex items-center gap-2 text-xs">
                <Checkbox
                  id="generator-mobile"
                  checked={options.mobile}
                  onCheckedChange={(mobile) =>
                    setSelection({
                      ...selection,
                      mobile,
                      features: options.features.filter((id) => {
                        const feature = features.find((item) => item.id === id)
                        return feature && !getFeatureAvailability(feature, { ...options, mobile })
                      }),
                    })
                  }
                />
                <label htmlFor="generator-mobile">{t('mobile')}</label>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Checkbox
                id="generator-umd"
                checked={options.umd}
                onCheckedChange={(umd) => setSelection({ ...selection, umd })}
              />
              <label htmlFor="generator-umd">{t('umd')}</label>
            </div>
          </div>
        </div>
        <div className="flex min-h-48 flex-1 flex-col border-t p-3">
          <div className="mb-2 flex items-center gap-2">
            <h2 className="font-semibold">{t('features')}</h2>
            <span className="home-leader" aria-hidden="true" />
            <span className="font-mono text-xs text-muted-foreground">
              {options.features.length} / {features.length}
            </span>
          </div>
          <div className="relative mb-2">
            <SearchIcon
              className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label={featureText('search')}
              placeholder={featureText('search')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-8!"
            />
          </div>
          <div className="overflow-y-auto px-0.5 @max-[52rem]/tools:max-h-64">
            {visibleFeatures.length === 0 && (
              <p role="status" className="py-4 text-xs text-muted-foreground">
                {featureText('empty')}
              </p>
            )}
            {visibleFeatures.map((feature) => (
              <div
                key={feature.id}
                className="flex min-h-8 items-center gap-2 rounded-sm px-1 text-xs hover:bg-(--wash) has-disabled:text-muted-foreground"
                title={feature.plugins.join(', ')}
              >
                <Checkbox
                  id={`feature-${feature.id}`}
                  checked={options.features.includes(feature.id)}
                  disabled={Boolean(getFeatureAvailability(feature, options))}
                  onCheckedChange={(checked) =>
                    setSelection({
                      ...selection,
                      features: checked
                        ? [...options.features, feature.id]
                        : options.features.filter((id) => id !== feature.id),
                    })
                  }
                />
                <label htmlFor={`feature-${feature.id}`} className="flex-1 py-1.5">
                  {featureLabel(feature.label)}
                </label>
                {getFeatureAvailability(feature, options) && (
                  <span className="text-[10px] text-muted-foreground">
                    {t(`unavailable-${getFeatureAvailability(feature, options) as 'version' | 'mobile'}`)}
                  </span>
                )}
                {feature.requiresLicense && (
                  <span className="max-w-26 text-right text-[11px] text-(--violet-ink)">{t('license-required')}</span>
                )}
              </div>
            ))}
          </div>
          {requirements.license && (
            <p className="mt-2 border-t pt-2 text-xs leading-5 text-muted-foreground">{t('license-note')}</p>
          )}
        </div>
      </section>
      <div className="flex min-w-0 flex-col">
        <Tabs className="min-h-0 flex-1 gap-0" value={file} onValueChange={(name) => setFile(String(name))}>
          <div className="tool-toolbar">
            <TabsList className="tool-tabs" aria-label={t('files')}>
              {Object.keys(files).map((name) => (
                <TabsTrigger key={name} value={name} className="font-mono text-xs!">
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
            <FileActions key={file} content={content} name={file.split('/').pop() ?? file} />
          </div>
          <TabsContent value={file} key={file} className="min-h-0 min-w-0">
            <CodePreview
              code={content}
              language={
                file.endsWith('.json')
                  ? 'json'
                  : file.endsWith('.html')
                    ? 'html'
                    : file.endsWith('.md')
                      ? 'markdown'
                      : 'javascript'
              }
              label={file}
              className="h-96 @min-[52rem]/tools:h-full"
            />
          </TabsContent>
        </Tabs>
        <section className="shrink-0 border-t">
          <div className="tool-toolbar">
            <span className="inline-flex items-center gap-2 text-xs font-medium">
              <TerminalIcon className="size-4" aria-hidden="true" />
              create-univer-project.mjs
            </span>
            <FileActions
              content={createProjectScript(files)}
              name="create-univer-project.mjs"
              downloadLabel={t('download-project')}
              showCopy={false}
            />
          </div>
          <CodePreview
            code={`node create-univer-project.mjs\ncd univer-starter\nnpm install\nnpm run ${options.umd ? 'build\nnpm run dev' : 'dev'}`}
            language="bash"
            label="Shell"
          />
        </section>
      </div>
    </div>
  )
}
