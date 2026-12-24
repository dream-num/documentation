'use client'

import type { ComponentProps } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export function Abbreviation({ title, children, ...props }: ComponentProps<'abbr'>) {
  if (!title) return <abbr {...props}>{children}</abbr>

  return (
    <abbr {...props}>
      <Popover>
        <PopoverTrigger
          openOnHover
          delay={120}
          closeDelay={100}
          className="cursor-help rounded-xs underline decoration-muted-foreground decoration-dotted underline-offset-4 hover:text-docs-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {children}
        </PopoverTrigger>
        <PopoverContent
          aria-label={typeof children === 'string' ? children : title}
          initialFocus={false}
          side="top"
          sideOffset={8}
          collisionPadding={16}
          className="max-w-[calc(100vw-2rem)] px-3.5 py-2.5 text-[13px]/[21px] shadow-sm"
        >
          {title}
        </PopoverContent>
      </Popover>
    </abbr>
  )
}
