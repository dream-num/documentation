'use client'

import dynamic from 'next/dynamic'
import Spinner from '@/components/animata/spinner'

function Loading() {
  return (
    <div className="grid size-full place-items-center" aria-busy="true">
      <Spinner />
    </div>
  )
}

export const editors = {
  sheets: dynamic(() => import('@/components/univer/sheets'), { ssr: false, loading: Loading }),
  docs: dynamic(() => import('@/components/univer/docs'), { ssr: false, loading: Loading }),
  slides: dynamic(() => import('@/components/univer/slides'), { ssr: false, loading: Loading }),
  bases: dynamic(() => import('@/components/univer/bases'), { ssr: false, loading: Loading }),
  boards: dynamic(() => import('@/components/univer/boards'), { ssr: false, loading: Loading }),
  pdfs: dynamic(() => import('@/components/univer/pdfs'), { ssr: false, loading: Loading }),
}
