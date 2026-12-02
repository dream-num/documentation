import type { ComponentProps, ReactNode } from 'react'
import { ArrowRightIcon, ExternalLinkIcon, FileTextIcon } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { clsx } from '@/lib/clsx'
import { normalizeDocsHref, stripLocalePrefix } from '@/lib/locale-path'

function isExternalHref(href?: string) {
  return Boolean(href && /^(?:https?:)?\/\//.test(href))
}

export function Cards({ className, ...props }: ComponentProps<'div'>) {
  return <div className={clsx(`my-5 grid gap-2.5 sm:grid-cols-2`, className)} {...props} />
}

export function Card({
  title,
  description,
  icon,
  href,
  className,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'href' | 'title'> & {
  href: string
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
}) {
  const resolvedHref = normalizeDocsHref(href)
  const locale = routing.locales.find(
    (candidate) => resolvedHref === `/${candidate}` || resolvedHref.startsWith(`/${candidate}/`),
  )
  const external = isExternalHref(resolvedHref)
  const titleContent = title ?? children
  const descriptionContent = description ?? (title ? children : undefined)
  const Icon = external ? ExternalLinkIcon : ArrowRightIcon

  return (
    <Link
      className={clsx(
        'not-prose group flex min-h-17 items-center gap-3 rounded-md border border-(--separator) bg-card p-3.5 text-sm no-underline transition-colors hover:border-docs-accent-border hover:bg-docs-accent-soft/45 focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none focus-visible:ring-inset',
        className,
      )}
      href={stripLocalePrefix(resolvedHref)}
      locale={locale}
      rel={external ? 'noreferrer' : props.rel}
      {...props}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded border border-(--separator) bg-docs-panel-head text-muted-foreground transition-colors group-hover:border-docs-accent-border group-hover:bg-docs-accent-soft group-hover:text-docs-accent [&_svg]:size-4">
        {icon ?? <FileTextIcon />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm/5 font-semibold text-foreground">{titleContent}</span>
        {descriptionContent ? (
          <span className="mt-0.5 block text-xs/5 text-muted-foreground">{descriptionContent}</span>
        ) : null}
      </span>
      <Icon className="size-3.5 shrink-0 text-muted-foreground opacity-70 transition-[color,opacity,translate] group-hover:translate-x-0.5 group-hover:text-docs-accent group-hover:opacity-100" />
    </Link>
  )
}
