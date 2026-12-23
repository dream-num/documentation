import { getErrorLocale } from '@/i18n/error-locales'
import { errors } from '@/lib/source'
import catalog from './catalog.json'

export function getErrorPages(lang: string) {
  const locale = getErrorLocale(lang)
  return catalog.map(({ code }) => {
    const page = errors.getPage([String(code)], locale)
    if (!page) throw new Error(`Missing documentation for U${code} in ${lang}`)
    return { code, title: page.data.title, description: page.data.description ?? '' }
  })
}
