export const errorLocales = ['en-US', 'zh-CN'] as const

export function getErrorLocale(locale: string) {
  return /^zh(?:-|$)/i.test(locale) ? 'zh-CN' : 'en-US'
}
