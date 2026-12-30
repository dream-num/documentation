import type { DiagnosticCode } from './lookup'
import { guides } from './guides'
import { errorLanguage, getErrorLabels } from './labels'

// Keep section IDs stable across languages, HTML links and MCP get_doc requests.
export function getErrorSections(lang: string, code: DiagnosticCode) {
  const labels = getErrorLabels(lang)
  const guide = guides[code][errorLanguage(lang)]
  return [
    { id: 'cause', heading: labels.why, text: guide.why },
    'outcome' in guide
      ? { id: 'outcome', heading: labels.outcome, text: guide.outcome }
      : { id: 'catch', heading: labels.capture, text: labels.catchError },
    { id: 'fix', heading: labels.fix, text: guide.fix },
  ]
}
