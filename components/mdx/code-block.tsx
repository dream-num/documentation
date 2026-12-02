import type { ComponentProps, ReactNode } from 'react'
import {
  SiAstro,
  SiCss,
  SiGnubash,
  SiHtml5,
  SiJavascript,
  SiJson,
  SiLatex,
  SiMdx,
  SiReact,
  SiTypescript,
  SiVuedotjs,
} from '@icons-pack/react-simple-icons'
import { CodeXml } from 'lucide-react'
import { isValidElement } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { clsx } from '@/lib/clsx'
import { CollapsibleCode } from './collapsible-code'
import { CopyCodeButton } from './copy-code-button'

type CodeBlockProps = ComponentProps<'pre'> & { 'data-language'?: string; 'data-meta'?: string }

export function InlineCode({ className, ...props }: ComponentProps<'code'>) {
  return (
    <code
      className={clsx(
        'rounded border border-(--separator) bg-(--code) px-1.5 py-[0.1em] font-mono text-[0.86em] font-medium wrap-anywhere text-foreground',
        className,
      )}
      {...props}
    />
  )
}

export function CodeBlockTabs({ children, className, defaultValue, ...props }: ComponentProps<typeof Tabs>) {
  function findFirstTabValue(node: ReactNode): string | undefined {
    const nodes = Array.isArray(node) ? node : [node]

    for (const child of nodes) {
      if (!isValidElement<{ value?: unknown; children?: ReactNode }>(child)) continue

      if (typeof child.props.value === 'string') return child.props.value

      const value = findFirstTabValue(child.props.children)
      if (value) return value
    }
  }

  return (
    <Tabs
      className={clsx('my-5 gap-0 overflow-hidden rounded-md border border-(--separator) bg-card', className)}
      defaultValue={defaultValue ?? findFirstTabValue(children)}
      {...props}
    >
      {children}
    </Tabs>
  )
}

export function CodeBlockTabsList({ className, ...props }: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={clsx(
        'h-9 w-full justify-start gap-0.5 overflow-x-auto rounded-none border-b border-(--separator) bg-docs-panel-head px-1.5 py-0',
        className,
      )}
      {...props}
    />
  )
}

export function CodeBlockTabsTrigger({ className, ...props }: ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      className={clsx(
        'relative h-9 flex-none rounded-none border-0 bg-transparent px-3 py-0 text-xs font-medium text-muted-foreground shadow-none transition-colors after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:bg-transparent hover:text-foreground data-active:bg-transparent data-active:text-foreground data-active:shadow-none data-active:after:bg-docs-accent dark:data-active:border-transparent dark:data-active:bg-transparent',
        className,
      )}
      {...props}
    />
  )
}

export function CodeBlockTab({ className, ...props }: ComponentProps<typeof TabsContent>) {
  return (
    <TabsContent
      className={clsx(
        'm-0',
        '[&_pre]:rounded-none [&_pre]:border-0',
        '*:data-code-block:my-0 *:data-code-block:rounded-none *:data-code-block:border-0 *:data-code-block:shadow-none',
        className,
      )}
      {...props}
    />
  )
}

export function CodeBlock({
  className,
  children,
  'data-language': dataLanguage,
  'data-meta': metadata,
  style,
  title,
  ...props
}: CodeBlockProps) {
  function extractText(node: ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (Array.isArray(node)) return node.map(extractText).join('')
    if (node && typeof node === 'object' && 'props' in node) {
      const props = node.props as { children?: ReactNode; className?: string }
      const text = extractText(props.children)
      return props.className?.split(/\s+/).includes('line') ? `${text}\n` : text
    }
    return ''
  }

  function findLanguage(node: ReactNode): string | undefined {
    const nodes = Array.isArray(node) ? node : [node]

    for (const child of nodes) {
      if (!isValidElement<{ className?: unknown; children?: ReactNode }>(child)) continue

      if (typeof child.props.className === 'string') {
        const language = child.props.className.match(/(?:^|\s)language-(\S+)/)?.[1]
        if (language) return language
      }

      const language = findLanguage(child.props.children)
      if (language) return language
    }
  }

  function formatLanguage(language?: string) {
    if (!language) return 'text'

    const labels: Record<string, string> = {
      astro: 'Astro',
      bash: 'Bash',
      css: 'CSS',
      html: 'HTML',
      javascript: 'JavaScript',
      js: 'JavaScript',
      json: 'JSON',
      jsx: 'JSX',
      mdx: 'MDX',
      sh: 'Shell',
      shell: 'Shell',
      ts: 'TypeScript',
      tsx: 'TSX',
      typescript: 'TypeScript',
      vue: 'Vue',
      tex: 'LaTeX',
    }

    return labels[language] ?? language.toUpperCase()
  }

  const code = extractText(children).trim()
  const languageName = dataLanguage ?? className?.match(/(?:^|\s)language-(\S+)/)?.[1] ?? findLanguage(children)
  const language = formatLanguage(languageName)
  const languageIcons: Record<string, typeof SiTypescript> = {
    Astro: SiAstro,
    Bash: SiGnubash,
    CSS: SiCss,
    HTML: SiHtml5,
    JavaScript: SiJavascript,
    JSON: SiJson,
    JSX: SiReact,
    LaTeX: SiLatex,
    MDX: SiMdx,
    Shell: SiGnubash,
    TSX: SiReact,
    TypeScript: SiTypescript,
    Vue: SiVuedotjs,
  }
  const LanguageIcon = languageIcons[language] ?? CodeXml
  const metadataTitle = metadata?.match(/(?:^|\s)(?:title|filename)=(["'])(.*?)\1/u)?.[2]
  const displayTitle = title ?? metadataTitle

  return (
    <div
      className="group relative my-5 overflow-hidden rounded-md border border-(--separator) bg-(--code)"
      data-code-block
    >
      <div className="flex h-9 items-center justify-between gap-2 border-b border-(--separator) bg-docs-panel-head pr-1.5 pl-3">
        <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
          <LanguageIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {displayTitle ? (
            <>
              <span className="truncate font-mono text-foreground">{displayTitle}</span>
              <span className="shrink-0 rounded border border-(--separator) bg-card px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground">
                {language}
              </span>
            </>
          ) : (
            <span>{language}</span>
          )}
        </span>
        <CopyCodeButton code={code} />
      </div>
      <CollapsibleCode collapsible={code.split(/\r?\n/).length > 20}>
        <pre
          className={clsx(
            'min-w-full overflow-x-auto py-3.5 font-mono text-[13px]/5 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit',
            className,
          )}
          data-language={dataLanguage}
          data-meta={metadata}
          style={style}
          title={displayTitle}
          {...props}
        >
          {children}
        </pre>
      </CollapsibleCode>
    </div>
  )
}
