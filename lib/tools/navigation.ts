import { FileSearchIcon, PaletteIcon, ScanSearchIcon, Settings2Icon, StampIcon } from 'lucide-react'

export const tools = [
  { id: 'initialization-generator', icon: Settings2Icon },
  { id: 'theme-customizer', icon: PaletteIcon },
  { id: 'snapshot-inspector', icon: ScanSearchIcon },
  { id: 'watermark-generator', icon: StampIcon },
  { id: 'error-lookup', icon: FileSearchIcon },
] as const

export function toolHref(id: (typeof tools)[number]['id']) {
  return id === 'error-lookup' ? '/errors' : `/tools/${id}`
}
