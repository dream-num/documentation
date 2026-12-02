import { clsx } from '@/lib/clsx'

const currentYear = new Date().getFullYear()

export function Footer({ className, variant = 'site' }: { className?: string; variant?: 'site' | 'content' }) {
  const isContent = variant === 'content'

  return (
    <footer
      className={clsx(
        'w-full text-muted-foreground',
        isContent ? 'mt-8 pt-2 pb-1 text-xs text-muted-foreground/80' : 'border-t bg-background px-4 py-3 text-sm',
        className,
      )}
      data-site-footer
    >
      <p className={clsx(isContent ? 'mx-0 max-w-none' : 'mx-auto flex max-w-384 items-center justify-center')}>
        &copy; {currentYear} DreamNum Co., Ltd.
      </p>
    </footer>
  )
}
