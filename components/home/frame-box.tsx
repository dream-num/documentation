import type { ReactNode } from 'react'

export function FrameBox({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative border border-(--edge) before:home-junction before:-top-[5px] before:-left-[5px] after:home-junction after:-top-[5px] after:-right-[5px] demo-moving:[view-transition-name:match-element] ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 before:home-junction before:-bottom-[5px] before:-left-[5px] after:home-junction after:-right-[5px] after:-bottom-[5px]"
      />
    </div>
  )
}
