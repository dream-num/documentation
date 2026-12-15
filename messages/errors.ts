import { getErrorLocale } from '@/i18n/error-locales'

const messages = {
  'en-US': { title: 'SDK errors', search: 'Search by code, module or error message' },
  'zh-CN': { title: 'SDK 错误码', search: '搜索错误码、模块或粘贴报错信息' },
}

export function getErrorMessages(locale: string) {
  return messages[getErrorLocale(locale)]
}
