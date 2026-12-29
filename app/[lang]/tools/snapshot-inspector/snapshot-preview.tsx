'use client'

import type { ReactNode } from 'react'
import { defaultTheme } from '@univerjs/themes'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { Component } from 'react'
import { RealUniverPreview } from '../theme-customizer/real-univer-preview'

class PreviewBoundary extends Component<{ children: ReactNode; message: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="alert" className="p-4 text-sm text-destructive">
        {this.props.message}
      </p>
    ) : (
      this.props.children
    )
  }
}

export function SnapshotPreview({ snapshot, kind }: { snapshot: Record<string, unknown>; kind: 'sheets' | 'docs' }) {
  const t = useTranslations('tools')
  const { resolvedTheme } = useTheme()
  return (
    <PreviewBoundary message={t('preview-error')}>
      <RealUniverPreview theme={defaultTheme} darkMode={resolvedTheme === 'dark'} kind={kind} snapshot={snapshot} />
    </PreviewBoundary>
  )
}
