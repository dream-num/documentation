import type { ReactNode } from 'react'

export function NavIconFrame({ icon }: { icon: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center *:size-4! *:rounded-none! *:border-0! *:bg-transparent! *:bg-none! *:p-0! *:shadow-none! [&_svg]:size-4!"
    >
      {icon}
    </span>
  )
}
