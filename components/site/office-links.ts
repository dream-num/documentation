import {
  ArrowLeftRightIcon,
  BracesIcon,
  CloudUploadIcon,
  FilePenLineIcon,
  GitPullRequestIcon,
  HistoryIcon,
  ScanEyeIcon,
  UsersIcon,
} from 'lucide-react'

export const products = {
  sheets: { label: 'Sheets', icon: 'SheetsMultiIcon' },
  docs: { label: 'Docs', icon: 'DocsMultiIcon' },
  slides: { label: 'Slides', icon: 'SlidesMultiIcon' },
  bases: { label: 'Bases', icon: 'BasesMultiIcon' },
  boards: { label: 'Boards', icon: 'BoardsMultiIcon' },
  pdfs: { label: 'PDFs', icon: 'PdfMultiIcon' },
} as const
export type Product = keyof typeof products
export const productIds = Object.keys(products) as Product[]

export const sdkSections = [
  {
    id: 'server',
    title: 'Server SDK',
    summary: 'home.serverSummary',
    items: [
      { href: '/server/collaboration/quick-start', icon: UsersIcon, label: 'home.collaboration' },
      { href: '/server/import-export', icon: ArrowLeftRightIcon, label: 'home.exchange' },
      { href: '/server/collaboration/extensions/history', icon: HistoryIcon, label: 'home.history' },
      { href: '/server/deployment', icon: CloudUploadIcon, label: 'home.deployment' },
    ],
  },
  {
    id: 'ai',
    title: 'AI SDK',
    summary: 'home.aiSummary',
    items: [
      { href: '/ai/content-operations', icon: FilePenLineIcon, label: 'home.operations' },
      { href: '/ai/worktree', icon: GitPullRequestIcon, label: 'home.review' },
      { href: '/ai/visual-inspection', icon: ScanEyeIcon, label: 'home.inspection' },
      { href: '/ai/examples', icon: BracesIcon, label: 'home.examples' },
    ],
  },
] as const
