'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'

export function TaskCheckbox({ defaultChecked }: { defaultChecked: boolean }) {
  const pathname = usePathname()
  const input = useRef<HTMLInputElement>(null)

  const storageKey = useCallback(
    (checkbox: HTMLInputElement) => {
      return `docs-task:${pathname}:${checkbox.labels?.[0]?.textContent?.trim()}`
    },
    [pathname],
  )

  useEffect(() => {
    const checkbox = input.current
    if (!checkbox) return
    try {
      const value = localStorage.getItem(storageKey(checkbox))
      checkbox.checked = value === null ? defaultChecked : value === 'true'
    } catch {
      // Storage may be disabled. The native checkbox still works for this visit.
    }
  }, [storageKey, defaultChecked])

  return (
    <input
      ref={input}
      type="checkbox"
      defaultChecked={defaultChecked}
      onChange={({ currentTarget }) => {
        try {
          const key = storageKey(currentTarget)
          if (currentTarget.checked === defaultChecked) localStorage.removeItem(key)
          else localStorage.setItem(key, String(currentTarget.checked))
        } catch {
          // Keep the current selection even without persistence.
        }
      }}
    />
  )
}
