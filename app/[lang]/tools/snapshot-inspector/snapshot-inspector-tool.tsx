'use client'

import {
  BracesIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  FileUpIcon,
  ScanSearchIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { ISnapshotReport } from '@/lib/tools/snapshot-inspector'
import Spinner from '@/components/animata/spinner'
import { ProductSketch } from '@/components/home/product-sketch'
import { FileActions } from '@/components/tools/file-actions'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { inspectSnapshot, isSnapshotObject, SNAPSHOT_MAX_BYTES, SNAPSHOT_SAMPLES } from '@/lib/tools/snapshot-inspector'

const SnapshotPreview = dynamic(() => import('./snapshot-preview').then((module) => module.SnapshotPreview), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center" aria-busy="true">
      <Spinner />
    </div>
  ),
})

export function SnapshotInspectorTool() {
  const t = useTranslations('tools')
  const [source, setSource] = useState('')
  const [result, setResult] = useState<{ value: Record<string, unknown>; report: ISnapshotReport } | null>(null)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const revision = useRef(0)
  const [dragging, setDragging] = useState(false)
  const previewRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (preview) previewRef.current?.scrollIntoView({ block: 'nearest' })
  }, [preview])

  const update = (text: string) => {
    revision.current++
    setSource(text)
    setResult(null)
    setError('')
    setPreview(false)
  }
  const inspect = (text = source) => {
    setPreview(false)
    if (new TextEncoder().encode(text).length > SNAPSHOT_MAX_BYTES) {
      setError(t('too-large'))
      setResult(null)
      return
    }
    try {
      const value: unknown = JSON.parse(text)
      if (!isSnapshotObject(value)) throw new Error('object')
      setResult({ value, report: inspectSnapshot(value) })
      setError('')
    } catch {
      setResult(null)
      setError(t('invalid-json'))
    }
  }
  const upload = async (file?: File) => {
    if (!file) return
    const request = ++revision.current
    setPreview(false)
    setResult(null)
    setSource('')
    setError('')
    if (file.size > SNAPSHOT_MAX_BYTES) {
      setError(t('too-large'))
      return
    }
    try {
      const text = await file.text()
      if (request === revision.current) {
        setSource(text)
        inspect(text)
      }
    } catch {
      if (request === revision.current) setError(t('invalid-json'))
    }
  }
  const loadSample = (kind: keyof typeof SNAPSHOT_SAMPLES) => {
    const text = JSON.stringify(SNAPSHOT_SAMPLES[kind], null, 2)
    update(text)
    inspect(text)
  }
  const canPreview =
    result &&
    ['sheets', 'docs'].includes(result.report.kind) &&
    result.report.counts.cells <= 20000 &&
    !result.report.issues.some((issue) => issue.severity === 'error')
  const report = result?.report
  const totalBytes = report?.sections.reduce((total, section) => total + section.bytes, 0) ?? 0

  return (
    <>
      <div className="tool-split [--settings-width:50%]">
        <section
          className="flex tool-settings flex-col"
          onDragOver={(event) => {
            if (event.dataTransfer.types.includes('Files')) {
              event.preventDefault()
              setDragging(true)
            }
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
          }}
          onDrop={async (event) => {
            if (!event.dataTransfer.types.includes('Files')) return
            event.preventDefault()
            setDragging(false)
            await upload(event.dataTransfer.files[0])
          }}
        >
          <div className="tool-toolbar">
            <label htmlFor="snapshot-source" className="flex items-center gap-2 font-semibold">
              <BracesIcon className="size-4 text-(--drawing)" />
              {t('input')}
            </label>
            <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
              <FileUpIcon />
              {t('upload')}
            </Button>
            <Input
              ref={inputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              aria-label={t('upload')}
              onChange={async (event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                await upload(file)
              }}
            />
          </div>
          <Textarea
            id="snapshot-source"
            spellCheck={false}
            value={source}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'snapshot-error' : undefined}
            data-dragging={dragging}
            onChange={(event) => update(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && source.trim()) {
                event.preventDefault()
                inspect()
              }
            }}
            placeholder={'{\n  "id": "workbook-1",\n  "sheetOrder": [],\n  "sheets": {}\n}'}
            className="block field-sizing-fixed h-64 flex-auto resize-y rounded-none border-0 bg-(--paper) p-3 font-mono text-xs leading-5 shadow-none placeholder:text-muted-foreground/75 focus-visible:ring-inset data-[dragging=true]:ring-2 data-[dragging=true]:ring-(--green-ink) data-[dragging=true]:ring-inset @min-[52rem]/tools:resize-none dark:bg-(--paper)"
          />
          {error && (
            <p id="snapshot-error" role="alert" className="px-4 pb-3 text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-1 border-t px-3 py-1.5">
            <span className="mr-3 text-xs text-muted-foreground">{t('local-only')}</span>
            <Button size="sm" variant="ghost" disabled={!source && !error} onClick={() => update('')}>
              {t('clear')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={!result}
              onClick={() => {
                if (result) setSource(JSON.stringify(result.value, null, 2))
              }}
            >
              {t('format')}
            </Button>
            <Button size="sm" onClick={() => inspect()} disabled={!source.trim()}>
              <ScanSearchIcon />
              {t('inspect')}
            </Button>
          </div>
        </section>
        <section className="flex min-w-0 flex-col">
          <div className="tool-toolbar">
            <h2 className="flex min-h-8 items-center gap-2 font-semibold">
              {t('issues')}
              {report && <span className="text-xs font-normal text-muted-foreground">{report.kind}</span>}
            </h2>
            <span className="text-xs text-muted-foreground">{t('checks-note')}</span>
          </div>
          {!report && (
            <div className="home-grid relative isolate flex flex-1 flex-col items-center justify-center gap-4 py-9">
              <h3 className="font-medium">{t('sample')}</h3>
              <div className="flex gap-3">
                {(['sheets', 'docs'] as const).map((kind) => (
                  <button
                    type="button"
                    key={kind}
                    data-product={kind}
                    onClick={() => loadSample(kind)}
                    className="group/product flex w-28 cursor-pointer flex-col items-center rounded-md border bg-(--paper) pt-3 pb-4 font-medium text-(--product-color) transition-colors hover:border-current focus-visible:outline-2"
                  >
                    <span className="w-20">
                      <ProductSketch product={kind} compact />
                    </span>
                    {kind === 'sheets' ? 'Sheets' : 'Docs'}
                  </button>
                ))}
              </div>
            </div>
          )}
          {report && result && (
            <>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="text-muted-foreground">{t('sample')}</span>
                  <Button variant="ghost" size="sm" onClick={() => loadSample('sheets')}>
                    Sheets
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => loadSample('docs')}>
                    Docs
                  </Button>
                </div>
                <dl className="flex flex-wrap justify-between gap-x-4 gap-y-2 border-y py-3">
                  {Object.entries(report.counts).map(([key, count]) => (
                    <div key={key}>
                      <dt className="text-xs text-muted-foreground">
                        {t(key === 'resources' ? 'resource-count' : (key as keyof ISnapshotReport['counts']))}
                      </dt>
                      <dd className="mt-1 text-xl font-[550] tabular-nums">{count.toLocaleString()}</dd>
                    </div>
                  ))}
                </dl>
                <div aria-live="polite">
                  {!report.issues.length ? (
                    <p className="flex items-center gap-2 text-(--green-ink)">
                      <CircleCheckIcon className="size-4" />
                      {t('no-issues')}
                    </p>
                  ) : (
                    <ul className="space-y-2 @max-[52rem]/tools:max-h-52 @max-[52rem]/tools:overflow-auto">
                      {report.issues.map((issue) => (
                        <li key={`${issue.code}-${issue.path}`} className="flex gap-2 text-xs">
                          {issue.severity === 'error' ? (
                            <CircleAlertIcon className="size-4 shrink-0 text-destructive" />
                          ) : (
                            <TriangleAlertIcon className="size-4 shrink-0 text-amber-600" />
                          )}
                          <div>
                            {t(`diagnostics.${issue.code}`)}
                            <code className="mt-1 block break-all text-muted-foreground">{issue.path}</code>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <Collapsible className="border-t pt-2" defaultOpen>
                  <CollapsibleTrigger
                    render={<Button variant="ghost" size="sm" className="group w-full justify-between px-0!" />}
                  >
                    {t('resources')}
                    <ChevronDownIcon className="size-3 group-aria-expanded:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-x-4 gap-y-2.5 overflow-auto py-2 @max-[52rem]/tools:max-h-44">
                      {report.sections.map((section) => (
                        <div key={section.name} className="col-span-3 grid grid-cols-subgrid items-center text-xs">
                          <dt className="truncate font-mono" title={section.name}>
                            {section.name}
                          </dt>
                          <dd className="col-span-2 grid grid-cols-subgrid items-center text-right text-muted-foreground tabular-nums">
                            <span className="h-1.5 rounded-sm bg-(--tint)" aria-hidden="true">
                              <span
                                className="block h-full rounded-sm bg-(--green-ink)"
                                style={{ width: `${(100 * section.bytes) / (totalBytes || 1)}%` }}
                              />
                            </span>
                            {section.bytes.toLocaleString()} B
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </CollapsibleContent>
                </Collapsible>
                <p className="text-xs leading-5 text-muted-foreground">{t('preview-note')}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-1.5">
                <Button
                  size="sm"
                  disabled={!canPreview}
                  onClick={() => setPreview(!preview)}
                  aria-expanded={preview}
                  aria-controls={preview ? 'snapshot-preview' : undefined}
                >
                  {t('preview')}
                </Button>
                <FileActions
                  key={source}
                  content={JSON.stringify(result.value, null, 2)}
                  name="snapshot.json"
                  downloadLabel={t('download')}
                />
              </div>
            </>
          )}
        </section>
      </div>
      {preview && canPreview && result && (
        <section
          ref={previewRef}
          id="snapshot-preview"
          aria-label={t('preview')}
          className="tool-editor scroll-mt-14 border-t"
          data-univer-preview-kind={result.report.kind}
        >
          <SnapshotPreview snapshot={result.value} kind={result.report.kind as 'sheets' | 'docs'} />
        </section>
      )}
    </>
  )
}
