import { PaletteIcon, ScanSearchIcon, Settings2Icon, StampIcon } from 'lucide-react'

export const tools = [
  { id: 'initialization-generator', icon: Settings2Icon },
  { id: 'theme-customizer', icon: PaletteIcon },
  { id: 'snapshot-inspector', icon: ScanSearchIcon },
  { id: 'watermark-generator', icon: StampIcon },
] as const
