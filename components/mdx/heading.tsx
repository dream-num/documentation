import type { ComponentProps, ElementType } from 'react'
import { LinkIcon } from 'lucide-react'
import { clsx } from '@/lib/clsx'

const headingClasses = {
  h2: 'group mt-10 scroll-m-24 text-[21px]/[29px] font-semibold tracking-[-0.02em] text-foreground first:mt-0',
  h3: 'group mt-8 scroll-m-24 text-[17px]/7 font-semibold tracking-[-0.015em] text-foreground',
  h4: 'group mt-6 scroll-m-24 text-[15px]/6 font-semibold tracking-[-0.01em] text-foreground',
}

export function createHeading<T extends 'h2' | 'h3' | 'h4'>(Tag: T) {
  function Heading({ className, id, children, ...props }: ComponentProps<T>) {
    const Component = Tag as ElementType

    return (
      <Component className={clsx(headingClasses[Tag], className)} id={id} {...props}>
        {id ? (
          <a className="not-prose inline-flex items-center gap-2 text-inherit no-underline" href={`#${id}`}>
            <span>{children}</span>
            <LinkIcon
              aria-hidden="true"
              className="size-3.5 text-docs-accent opacity-0 transition-opacity group-hover:opacity-75"
            />
          </a>
        ) : (
          children
        )}
      </Component>
    )
  }

  return Heading
}
