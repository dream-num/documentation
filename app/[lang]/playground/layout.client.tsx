'use client'

import type { ReactNode } from 'react'
import { useEffect, useSyncExternalStore } from 'react'

interface IProps {
  children: ReactNode
  header: ReactNode
}

export function LayoutProvider(props: IProps) {
  const { children, header } = props
  // The hosting frame is fixed for the lifetime of this document.
  const embedded = useSyncExternalStore(
    () => () => {},
    () => window.parent !== window,
    () => false,
  )

  useEffect(() => {
    if (window.parent === window) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target instanceof HTMLElement) {
          const height = entry.target.scrollHeight
          window.parent.postMessage(
            {
              type: 'setHeight',
              height,
            },
            '*',
          )
        }
      }
    })

    observer.observe(document.documentElement)

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <>
      {!embedded && header}
      {children}
    </>
  )
}
