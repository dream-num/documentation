import type { MDXComponents } from 'mdx/types'
import { PlaygroundFrame } from '@/components/playground/playground-frame'
import { Abbreviation } from './abbreviation'
import { Card, Cards } from './cards'
import { CodeBlockTab, CodeBlockTabs, CodeBlockTabsList, CodeBlockTabsTrigger, InlineCode } from './code-block'
import { createHeading } from './heading'
import { DocsImage } from './image'
import { InstallTabs, PackageInstallPre } from './install-tabs'
import { DocsListItem } from './list-item'
import { Mermaid } from './mermaid'
import { MetaData } from './meta-data'
import { Step, Steps } from './steps'
import { ConfigKey, DocsTable } from './table'
import { Tab, Tabs } from './tabs'

export function getGuidesMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    h2: createHeading('h2'),
    h3: createHeading('h3'),
    h4: createHeading('h4'),
    abbr: Abbreviation,
    img: DocsImage,
    li: DocsListItem,
    table: DocsTable,
    ConfigKey,
    pre: PackageInstallPre,
    code: InlineCode,
    CodeBlockTabs,
    CodeBlockTabsList,
    CodeBlockTabsTrigger,
    CodeBlockTab,
    InstallTabs,
    Tabs,
    Tab,
    Steps,
    Step,
    Cards,
    Card,
    Mermaid,
    MetaData,
    PlaygroundFrame,
    ...components,
  }
}
