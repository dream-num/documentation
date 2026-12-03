'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { PackageManager } from './install-command'
import { CopyCodeButton } from './copy-code-button'
import { PACKAGE_MANAGERS } from './install-command'

export function InstallTabsPanel({ commands }: { commands: Record<PackageManager, string> }) {
  const [activeManager, setActiveManager] = useState<PackageManager>('pnpm')

  return (
    <Tabs
      className="my-5 gap-0 overflow-hidden rounded-lg border border-(--separator) bg-(--code)"
      data-code-block
      data-mdx-tabs
      value={activeManager}
      onValueChange={(value) => {
        if (typeof value === 'string' && PACKAGE_MANAGERS.includes(value as PackageManager)) {
          setActiveManager(value as PackageManager)
        }
      }}
    >
      <div className="flex h-9 items-center justify-between gap-2 border-b border-(--separator) bg-docs-panel-head pr-1.5 pl-1">
        <TabsList className="h-9 justify-start gap-0.5 rounded-none bg-transparent p-0">
          {PACKAGE_MANAGERS.map((manager) => (
            <TabsTrigger
              key={manager}
              value={manager}
              className="relative h-9 flex-none rounded-none border-0 bg-transparent px-3 py-0 font-mono text-xs font-medium text-muted-foreground shadow-none transition-colors after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:bg-transparent hover:text-foreground data-active:bg-transparent data-active:text-foreground data-active:shadow-none data-active:after:bg-docs-accent dark:data-active:border-transparent dark:data-active:bg-transparent"
            >
              {manager}
            </TabsTrigger>
          ))}
        </TabsList>
        <CopyCodeButton code={commands[activeManager]} />
      </div>
      {PACKAGE_MANAGERS.map((manager) => (
        <TabsContent key={manager} keepMounted value={manager} className="m-0">
          <pre className="min-w-full overflow-x-auto px-4 py-3 font-mono text-[13px]/5 text-foreground">
            <code className="border-0 bg-transparent p-0 font-mono text-inherit">{commands[manager]}</code>
          </pre>
        </TabsContent>
      ))}
    </Tabs>
  )
}
