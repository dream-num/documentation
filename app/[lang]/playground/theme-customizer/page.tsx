import { SiteHeader } from '@/components/site/header'
import { LayoutProvider } from '../layout.client'
import { ThemeCustomizerApp } from './components/theme-customizer-app'

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return (
    <LayoutProvider header={<SiteHeader lang={lang} />}>
      <ThemeCustomizerApp />
    </LayoutProvider>
  )
}
