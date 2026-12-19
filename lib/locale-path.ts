import type { Locale } from '@/i18n/routing'
import { routing } from '@/i18n/routing'

const localePattern = new RegExp(`^/(?:${routing.locales.join('|')})(?=/|$)`)

export function getContentLocale(path: string): Locale {
  const withoutExtension = path.replace(/\.mdx?$/, '')
  for (const locale of routing.locales) {
    if (withoutExtension.endsWith(`.${locale}`)) return locale
  }
  return routing.defaultLocale
}

export function stripLocalePrefix(pathname: string) {
  return pathname.replace(localePattern, '') || '/'
}

export function withLocale(lang: string, pathname: string) {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`

  if (lang === routing.defaultLocale) {
    return normalizedPath
  }

  return `/${lang}${normalizedPath}`
}

export function isPathActive(pathname: string, href: string) {
  const normalizedPathname = stripLocalePrefix(pathname)
  const normalizedHref = stripLocalePrefix(href)

  if (normalizedPathname === normalizedHref) return true
  if (normalizedHref === '/') return normalizedPathname === '/'

  return normalizedPathname.startsWith(`${normalizedHref}/`)
}

export function normalizeDocsHref(href: string) {
  if (!/^(?:https?:)?\/\/docs\.univer\.ai(?:[/?#]|$)/i.test(href)) return href
  const url = new URL(href.startsWith('//') ? `https:${href}` : href)
  const path = stripLocalePrefix(url.pathname)
  if (path !== '/' && !/^\/(?:overview|guides|reference|server|ai|blog|errors|tools|showcase|icons)(?:\/|$)/.test(path))
    return href
  return `${url.pathname}${url.search}${url.hash}`
}
