import type { ReactNode } from 'react'
import { ArrowUpRightIcon } from 'lucide-react'
import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { SiteHeader } from './header'

interface ISiteFrameProps {
  lang: Locale
  children: ReactNode
  blog?: boolean
}

export async function SiteFrame({ lang, children, blog = false }: ISiteFrameProps) {
  return (
    <div className="min-h-screen bg-(--paper) text-[0.8125rem] text-(--ink) home-palette [--cell-pad:1.5rem] max-[1080px]:[--cell-pad:1rem] max-[600px]:[--cell-pad:0.85rem]">
      <SiteHeader lang={lang} />
      {children}
      <footer className="mx-auto flex min-h-[4.8rem] w-(--home-width) items-center gap-[1.2rem] border-t border-(--edge) text-xs text-(--secondary-ink) max-[600px]:gap-[0.7rem] max-[600px]:text-[0.68rem] demo-moving:[view-transition-name:match-element] [&>a]:flex [&>a]:items-center [&>a]:gap-1 [&>a:hover]:text-(--accent-ink) [&>span]:mr-auto">
        <span>© {new Date().getFullYear()} DreamNum Co., Ltd.</span>
        <Link href="/overview/mcp">MCP</Link>
        {!blog && <Link href="/blog/rss.xml">RSS</Link>}
        <a href="https://github.com/dream-num/univer">
          GitHub <ArrowUpRightIcon size={13} aria-hidden="true" />
        </a>
      </footer>
    </div>
  )
}
