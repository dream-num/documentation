'use client'

import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { TabsContent, TabsList, Tabs as TabsRoot, TabsTrigger } from '@/components/ui/tabs'
import { clsx } from '@/lib/clsx'

interface ITabProps extends ComponentProps<'div'> {
  label?: string
}

interface ITabsProps {
  children: ReactNode
  className?: string
  items?: string[]
  variant?: 'default' | 'install'
}

export function Tabs({ items, children, className, variant = 'default' }: ITabsProps) {
  function getChildLabel(child: ReactNode, fallback: string) {
    if (!isValidElement<ITabProps>(child)) {
      return fallback
    }
    return child.props.label ?? fallback
  }

  const childrenArray = Children.toArray(children)
  const labels = items ?? childrenArray.map((child, index) => getChildLabel(child, `Tab ${index + 1}`))
  const defaultValue = labels[0] ?? 'tab-1'
  const install = variant === 'install'

  return (
    <TabsRoot
      className={clsx(
        install ? 'my-5' : 'my-5 gap-0 overflow-hidden rounded-md border border-(--separator) bg-card',
        className,
      )}
      data-mdx-tabs
      defaultValue={defaultValue}
    >
      <TabsList
        className={clsx(
          install
            ? 'inline-flex h-8 w-fit max-w-full self-start overflow-x-auto rounded-md border border-(--separator) bg-docs-panel-head p-0.5'
            : 'flex h-9 w-full max-w-full justify-start gap-0.5 overflow-x-auto rounded-none border-b border-(--separator) bg-docs-panel-head px-1.5 py-0',
        )}
      >
        {labels.map((label) => (
          <TabsTrigger
            className={clsx(
              install
                ? 'h-[calc(100%-1px)] flex-1 rounded px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground data-active:bg-card data-active:text-foreground'
                : 'relative h-9 flex-none rounded-none border-0 bg-transparent px-3 py-0 text-xs font-medium text-muted-foreground shadow-none transition-colors after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:bg-transparent hover:text-foreground data-active:bg-transparent data-active:text-foreground data-active:shadow-none data-active:after:bg-docs-accent dark:data-active:border-transparent dark:data-active:bg-transparent',
            )}
            key={label}
            value={label}
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {childrenArray.map((child, index) => {
        const label = labels[index] ?? `Tab ${index + 1}`

        return (
          <TabsContent
            className={clsx(
              'm-0',
              install
                ? 'p-0 *:data-code-block:my-0'
                : 'p-4 has-[>[data-code-block]:only-child]:p-0 [&>[data-code-block]:only-child]:my-0 [&>[data-code-block]:only-child]:rounded-none [&>[data-code-block]:only-child]:border-0 [&>[data-code-block]:only-child]:shadow-none',
            )}
            key={label}
            keepMounted
            value={label}
          >
            {child}
          </TabsContent>
        )
      })}
    </TabsRoot>
  )
}

export function Tab({ children }: ITabProps): ReactElement {
  return <>{children}</>
}
