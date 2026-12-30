export const errorLocales = ['en-US', 'zh-CN'] as const

export function errorLocale(locale: string) {
  return errorLocales.find((lang) => lang === locale) ?? 'en-US'
}

const labels = {
  zh: {
    title: 'SDK 错误码查询',
    placeholder: '输入错误码、成员名或粘贴完整报错',
    privacy: '粘贴的内容仅在当前浏览器中解析。',
    browse: '全部错误',
    matches: '查询结果',
    all: '全部',
    behavior: '错误行为',
    allPackages: '全部 npm 包',
    searchPackages: '搜索 npm 包名',
    noPackages: '没有匹配的包',
    reset: '清除筛选',
    filteredEmpty: '没有符合筛选条件的错误码',
    clear: '清空查询',
    unknown: '没有匹配的错误码',
    check: '请核对拼写和 SDK 版本。尚未发布或第三方插件的错误码可能未收录。',
    back: '全部错误码',
    fail: '抛出异常或拒绝 Promise',
    report: '报告问题，不抛异常',
    effects: {
      fail: '执行在出错处中断。捕获异常后可读取 error.diagnosticCode。',
      report: '操作可能继续、被跳过或返回失败结果。请检查日志、回调或返回值。',
    },
    outcome: '调用结果',
    capture: '如何捕获',
    catchError:
      '用 try...catch 捕获调用抛出的异常。如果接口返回 Promise，请在 try 块中 await 这次调用。捕获后可通过异常对象的 diagnosticCode 属性识别错误码。',
    why: '触发原因',
    fix: '修复方法',
    checks: '排查步骤',
    before: '错误示例',
    after: '正确用法',
    version: '适用版本',
    preview: '预览中，尚未发布',
    api: '相关接口或配置',
    label: '错误码查询',
  },
  en: {
    title: 'SDK error lookup',
    placeholder: 'Enter a code, name or message',
    privacy: 'Pasted messages stay in this browser.',
    browse: 'All errors',
    matches: 'Results',
    all: 'All',
    behavior: 'Error behavior',
    allPackages: 'All packages',
    searchPackages: 'Search npm packages',
    noPackages: 'No matching packages',
    reset: 'Clear filters',
    filteredEmpty: 'No errors match these filters',
    clear: 'Clear search',
    unknown: 'No matching error',
    check: 'Check the spelling and your SDK version. Codes from unreleased or third-party plugins may be missing.',
    back: 'All error codes',
    fail: 'Throws or rejects a promise',
    report: 'Reports without throwing',
    effects: {
      fail: 'Execution stops at the point of failure. Read error.diagnosticCode in your catch block.',
      report:
        'Check the log, callback or return value. The SDK may continue, skip the operation or return a failure result.',
    },
    outcome: 'What happens next',
    capture: 'How to catch this error',
    catchError:
      'Wrap the call in try...catch. If the API returns a promise, await it inside the try block. Check the diagnosticCode property of the caught error.',
    why: 'What happened',
    fix: 'How to fix it',
    checks: 'What to check',
    before: 'Triggers this error',
    after: 'Correct usage',
    version: 'SDK version',
    preview: 'Preview · Not released',
    api: 'Interface or setting',
    label: 'Error codes',
  },
} as const

export function errorLanguage(locale: string) {
  return errorLocale(locale) === 'zh-CN' ? 'zh' : 'en'
}

export function getErrorLabels(locale: string) {
  return labels[errorLanguage(locale)]
}
