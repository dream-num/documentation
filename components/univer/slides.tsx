'use client'

import ChartUIEnUS from '@univerjs-pro/chart-ui/locale/en-US'
import EngineChartEnUS from '@univerjs-pro/engine-chart/locale/en-US'
import { replaceSmartArtTextContent, ShapeFillEnum } from '@univerjs-pro/engine-shape'
import ShapeEditorUIEnUS from '@univerjs-pro/shape-editor-ui/locale/en-US'
import { UniverSlidesPlugin } from '@univerjs-pro/slides'
import { UniverSlidesChartPlugin } from '@univerjs-pro/slides-chart'
import { UniverSlidesChartMobileUIPlugin, UniverSlidesChartUIPlugin } from '@univerjs-pro/slides-chart-ui'
import SlidesChartUIEnUS from '@univerjs-pro/slides-chart-ui/locale/en-US'
import { UniverSlidesTablePlugin } from '@univerjs-pro/slides-table'
import { UniverSlidesTableMobileUIPlugin, UniverSlidesTableUIPlugin } from '@univerjs-pro/slides-table-ui'
import SlidesTableUIEnUS from '@univerjs-pro/slides-table-ui/locale/en-US'
import { UniverSlidesMobileUIPlugin, UniverSlidesUIPlugin } from '@univerjs-pro/slides-ui'
import SlidesUIEnUS from '@univerjs-pro/slides-ui/locale/en-US'
import SlidesEnUS from '@univerjs-pro/slides/locale/en-US'
import { BooleanNumber, mergeLocales, UniverInstanceType } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { useCallback } from 'react'
import type { IEditorProps, IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { createSlides } from './slides-data'
import { palette as c, workshop } from './workshop'
import '@univerjs-pro/shape-editor-ui/lib/index.css'
import '@univerjs-pro/slides-ui/lib/index.css'
import '@univerjs-pro/chart-ui/lib/index.css'
import '@univerjs-pro/slides-chart-ui/lib/index.css'
import '@univerjs-pro/slides-table-ui/lib/index.css'
import '@univerjs-pro/engine-shape/facade'
import '@univerjs-pro/slides/facade'
import '@univerjs-pro/slides-chart/facade'
import '@univerjs-pro/slides-table/facade'

const locales = mergeLocales(
  ShapeEditorUIEnUS,
  SlidesEnUS,
  SlidesUIEnUS,
  EngineChartEnUS,
  ChartUIEnUS,
  SlidesChartUIEnUS,
  SlidesTableUIEnUS,
)

export default function SlidesDemo({ theme, darkMode }: IEditorProps) {
  const seedSlides = useCallback((univerAPI: ReturnType<typeof FUniver.newAPI>) => {
    const presentation = univerAPI.getActivePresentation()!
    const { sessions, waiting } = workshop
    const notes = {
      cover: 'Ask the room leads to compare bookings across the two time slots.',
      demand: `There are ${waiting} more requests than places in the two busiest sessions. Spare seats in other sessions do not clear the queue.`,
      schedule: 'Check the room, instructor and time for every session.',
      flow: 'Demonstrate check-in for a single group before opening the desk.',
      costs:
        'Compare staffing and materials separately. The two options use the same instructors and differ only in seat count.',
      scenarios:
        'Invite nine people from the Sheets queue and five from Bases. Recheck the budget if any unit price changes.',
      actions: 'Ask both leads to confirm a follow-up session before sending invitations.',
    }
    for (const [id, note] of Object.entries(notes)) presentation.getSlideById(id)!.setSpeakerNotes(note)
    function insertTable(id: string, rows: string[][], widths: number[], top: number, height: number) {
      const target = presentation.getSlideById(id)!
      const table = target.insertTable(
        target.newTable().setValues(rows).setAbsolutePosition(54, top).setSize(732, height).build(),
      )!
      widths.forEach((width, i) => table.setColumnWidth(i, width))
      table.setCellTextStyle(table.getTableRange(), { fs: 12, ff: 'Arial' })
      table.setCellTextColor(table.getTableRange(), c.ink)
      rows.forEach((_, i) =>
        table.setCellBackground(table.getRowsRange(i), i === 0 ? c.tint : i % 2 ? c.paper : c.wash),
      )
      table.setCellTextColor(table.getRowsRange(0), c.emphasis)
      table.setCellTextStyle(table.getRowsRange(0), { bl: BooleanNumber.TRUE })
    }
    insertTable(
      'schedule',
      [
        ['Session', 'Lab', 'Room', 'Time', 'Lead'],
        ...sessions.map((s) => [s.product, s.title, s.room, s.time, s.lead]),
      ],
      [128, 270, 104, 116, 114],
      141,
      252,
    )
    insertTable(
      'scenarios',
      [
        ['Plan', 'Admit', 'Waiting', 'New cost', 'Balance'],
        ...workshop.options.map((o) => [
          o.label,
          String(o.accepted),
          String(o.remaining),
          `$${o.cost}`,
          o.balance < 0 ? `−$${-o.balance}` : `$${o.balance}`,
        ]),
      ],
      [222, 110, 120, 140, 140],
      151,
      178,
    )
    const flow = presentation.getSlideById('flow')!
    const diagram = flow.insertSmartArt('urn:microsoft.com/office/officeart/2005/8/layout/process1', {
      left: 58,
      top: 170,
      width: 724,
      height: 112,
    })!
    const data = diagram.getSmartArtData()!
    const labels = ['Check in', 'Release seats', 'Call waitlist']
    Object.entries(data.nodes).forEach(([id, node], i) => {
      diagram.updateSmartArtNode(id, { text: replaceSmartArtTextContent(node.text, labels[i]) })
    })
    const styled = structuredClone(diagram.getSmartArtData()!)
    for (const shape of Object.values(styled.presentationShapes)) {
      if (shape.shapeData.fill?.fillType === ShapeFillEnum.SolidFill) {
        shape.shapeData.fill.color = shape.dataNodeIds.length ? c.emphasis : c.line
      }
    }
    diagram.setSmartArtData(styled)
  }, [])

  const initialize = useCallback<IUniverCanvasProps['initialize']>(
    (univer, { container, mobile }) => {
      univer.registerPlugin(UniverSlidesPlugin)
      univer.registerPlugin(mobile ? UniverSlidesMobileUIPlugin : UniverSlidesUIPlugin)
      univer.registerPlugin(UniverSlidesChartPlugin)
      univer.registerPlugin(mobile ? UniverSlidesChartMobileUIPlugin : UniverSlidesChartUIPlugin)
      univer.registerPlugin(UniverSlidesTablePlugin)
      univer.registerPlugin(mobile ? UniverSlidesTableMobileUIPlugin : UniverSlidesTableUIPlugin)
      univer.createUnit(
        UniverInstanceType.UNIVER_SLIDE,
        createSlides(container.clientWidth, container.clientHeight, mobile),
      )

      const univerAPI = FUniver.newAPI(univer)
      return { api: univerAPI, onRendered: () => seedSlides(univerAPI) }
    },
    [seedSlides],
  )

  return <UniverCanvas theme={theme} darkMode={darkMode} initialize={initialize} locales={locales} />
}
