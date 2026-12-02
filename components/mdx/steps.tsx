import type { ComponentProps } from 'react'
import { clsx } from '@/lib/clsx'

export interface IStepProps extends ComponentProps<'li'> {
  title?: string
}

export function Step({ children, className, title, ...props }: IStepProps) {
  return (
    <li
      className={clsx(
        'relative pb-8 pl-6 after:absolute after:top-7 after:bottom-1 after:left-0 after:w-px after:bg-(--separator) last:pb-0 last:after:hidden',
        className,
      )}
      {...props}
      data-slot="step"
    >
      <span
        aria-hidden="true"
        className="absolute top-0 -left-3 flex size-6 items-center justify-center rounded border border-(--separator) bg-card font-mono text-xs font-semibold text-foreground before:content-[counter(list-item)]"
      />
      {title ? (
        <h3 className="mt-0 mb-1.5 text-[15px]! leading-6! font-semibold! tracking-[-0.01em]! text-foreground">
          {title}
        </h3>
      ) : null}
      <div className="text-sm/6 text-foreground/85 [&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </li>
  )
}

export type IStepsProps = ComponentProps<'ol'>

export function Steps({ className, ...props }: IStepsProps) {
  return <ol className={clsx('ml-3 list-none pl-0 [&>li+li]:mt-0!', className)} {...props} data-slot="steps" />
}
