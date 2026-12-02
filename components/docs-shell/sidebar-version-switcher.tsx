'use client'

import { CheckIcon, ChevronDownIcon, ChevronsUpDownIcon, TagIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { getGuideVersionHref, guideVersions } from '@/lib/guides/versions'

export function SidebarVersionSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale()
  const t = useTranslations('docs')
  const currentVersion = guideVersions.find((version) => version.isCurrent) ?? guideVersions[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          compact ? (
            <button
              aria-label={`${t('version')}: ${currentVersion?.label ?? ''}`}
              className="inline-flex h-6 shrink-0 items-center gap-1 rounded border border-(--separator) bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:outline-none"
              type="button"
            />
          ) : (
            <button
              className="flex h-9 w-full items-center gap-2 rounded-md border border-(--separator) bg-card px-2.5 text-left transition-colors hover:border-foreground/20 hover:bg-accent/60 focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:outline-none focus-visible:ring-inset"
              type="button"
            />
          )
        }
      >
        {compact ? (
          <>
            <span>{currentVersion?.label}</span>
            <ChevronDownIcon aria-hidden="true" className="size-3 shrink-0 opacity-70" />
          </>
        ) : (
          <>
            <TagIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">{t('version')}</span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{currentVersion?.label}</span>
            <ChevronsUpDownIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? 'end' : 'start'} className="w-56">
        {guideVersions.map((version) => {
          const href = getGuideVersionHref(version, locale)
          const content = (
            <>
              <span className="font-mono text-xs">{version.label}</span>
              {version.isCurrent ? <CheckIcon className="size-3.5 text-docs-accent" /> : null}
            </>
          )

          return href ? (
            <DropdownMenuItem key={version.value} render={<a className="justify-between" href={href} />}>
              {content}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem className="justify-between" closeOnClick={false} key={version.value}>
              {content}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
