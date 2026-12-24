'use client'

import { DocumentFlavor, UniverInstanceType } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { useCallback } from 'react'
import type { IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { createWorkshopDocument } from './docs-data'

export default function DocsDemo({ documentMode }: { documentMode: 'modern' | 'traditional' }) {
  const initialize = useCallback<IUniverCanvasProps['initialize']>(
    (univer, { container, mobile }) => {
      const documentData = createWorkshopDocument(
        documentMode === 'modern' ? DocumentFlavor.MODERN : DocumentFlavor.TRADITIONAL,
        container.clientWidth,
        mobile,
      )
      univer.createUnit(UniverInstanceType.UNIVER_DOC, documentData)
      return { api: FUniver.newAPI(univer) }
    },
    [documentMode],
  )

  return <UniverCanvas initialize={initialize} />
}
