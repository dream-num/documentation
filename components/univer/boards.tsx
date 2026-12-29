'use client'

import type { BoardModel } from '@univerjs-pro/boards'
import {
  BoardConnectorSite,
  createBoardConnectorElement,
  createBoardContainerElement,
  createBoardStickyElement,
  createBoardSwimlaneElement,
  createBoardTextBoxShapeElement,
  UniverBoardsPlugin,
} from '@univerjs-pro/boards'
import { UniverBoardsLatexUIPlugin } from '@univerjs-pro/boards-latex-ui'
import { BoardViewportService, UniverBoardsMobileUIPlugin, UniverBoardsUIPlugin } from '@univerjs-pro/boards-ui'
import BoardsUIEnUS from '@univerjs-pro/boards-ui/locale/en-US'
import { ShapeFillEnum, ShapeLineTypeEnum, ShapeTextWrapType, ShapeTypeEnum } from '@univerjs-pro/engine-shape'
import InkUIEnUS from '@univerjs-pro/ink-ui/locale/en-US'
import ShapeEditorUIEnUS from '@univerjs-pro/shape-editor-ui/locale/en-US'
import { BooleanNumber, HorizontalAlign, IUniverInstanceService, mergeLocales, VerticalAlign } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { IRenderManagerService } from '@univerjs/engine-render'
import { useCallback } from 'react'
import type { IEditorProps, IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { palette as c, workshop } from './workshop'
import '@univerjs-pro/boards-ui/lib/index.css'
import '@univerjs-pro/boards/facade'

const locales = mergeLocales(ShapeEditorUIEnUS, InkUIEnUS, BoardsUIEnUS)

export default function BoardsDemo({ theme, darkMode }: IEditorProps) {
  const seedBoard = useCallback((univerAPI: ReturnType<typeof FUniver.newAPI>) => {
    const { name, sessions, waiting } = workshop
    const board = univerAPI.createBoard({ id: 'boards-home-demo', name })

    const frame = createBoardContainerElement({
      id: 'check-in',
      left: 40,
      top: 40,
      width: 1112,
      height: 652,
      title: name + '    /    On-site check-in',
      fillColor: c.wash,
      strokeColor: c.outline,
      strokeWidth: 1,
    })
    const notes = createBoardContainerElement({
      id: 'notes',
      parentId: frame.id,
      left: 24,
      top: 56,
      width: 242,
      height: 562,
      title: '01   Room schedule',
      fillColor: c.paper,
      strokeColor: c.edge,
      strokeWidth: 1,
    })
    const flow = createBoardContainerElement({
      id: 'flow',
      parentId: frame.id,
      left: 286,
      top: 56,
      width: 802,
      height: 324,
      title: '02   From arrival to admission',
      fillColor: c.paper,
      strokeColor: c.edge,
      strokeWidth: 1,
    })
    const pipeline = createBoardSwimlaneElement({
      id: 'pipeline',
      parentId: frame.id,
      left: 286,
      top: 400,
      width: 802,
      height: 218,
      title: '03   Team assignments',
      fillColor: c.paper,
      strokeColor: c.edge,
      strokeWidth: 1,
      orientation: 'vertical',
      headerSize: 40,
      lanes: [
        { id: 'desk', title: 'Registration desk', size: 267 },
        { id: 'room', title: 'Room lead', size: 267 },
        { id: 'support', title: 'Volunteer', size: 268 },
      ],
    })
    function createCard(
      id: string,
      text: string,
      left: number,
      top: number,
      width: number,
      height: number,
      fill: string,
      parentId: string,
      { laneId, shapeType = ShapeTypeEnum.RoundRect }: { laneId?: string; shapeType?: ShapeTypeEnum } = {},
    ) {
      const card = createBoardTextBoxShapeElement({
        id,
        text,
        left: left - 326,
        top: top - (parentId === pipeline.id ? 440 : 96),
        width,
        height,
        parentId,
        laneId,
        horizontalAlign: HorizontalAlign.CENTER,
        verticalAlign: VerticalAlign.MIDDLE,
        textStyle: { fs: 14, bl: BooleanNumber.TRUE, cl: { rgb: c.ink } },
        textWrap: ShapeTextWrapType.Square,
      })
      return {
        ...card,
        shapeData: {
          ...card.shapeData,
          shapeType,
          fill: { fillType: ShapeFillEnum.SolidFill, color: fill },
          stroke: { lineStrokeType: ShapeLineTypeEnum.SolidLine, color: c.outline, width: 1 },
          textRectPadding: { left: 5, right: 5, top: 5, bottom: 5 },
        },
      }
    }
    const schedule = (start: number) =>
      sessions
        .slice(start, start + 3)
        .map(({ product, room, lead }) => `${room}   /   ${product}   ·   ${lead}`)
        .join('\n')
    const stickies = [
      [`10:00   Morning labs\n\n${schedule(0)}`, c.tint],
      [`14:00   Afternoon labs\n\n${schedule(3)}`, c.mint],
      [
        `Waitlist    /    ${waiting} people\n\nRelease empty seats at\n10:10 and 14:10. Call in\norder of arrival.`,
        c.lilac,
      ],
    ].map(([text, fillColor], index) => {
      const sticky = createBoardStickyElement({
        id: `note-${index}`,
        parentId: notes.id,
        left: 20,
        top: 56 + index * 158,
        width: 202,
        height: 138,
        fillColor,
      })
      Object.assign(sticky.shapeData, {
        shapeText: {
          isRichText: false,
          isHorizontal: true,
          text,
          fontFamily: 'Arial',
          fontSize: 13,
          color: c.ink,
        },
        textRectPadding: { left: 14, right: 14, top: 16, bottom: 12 },
      })
      return sticky
    })
    const cards = [
      createCard('scan', 'Scan ticket', 352, 134, 142, 54, c.tint, flow.id),
      createCard('lookup', 'Look up ID', 556, 134, 142, 54, c.wash, flow.id),
      createCard('reserved', 'Seat', 768, 122, 132, 78, c.tint, flow.id, {
        shapeType: ShapeTypeEnum.Diamond,
      }),
      createCard('admit', 'Check in', 962, 134, 142, 54, c.mint, flow.id),
      createCard('manual', 'Group ID', 352, 232, 142, 54, c.wash, flow.id),
      createCard('queue', 'Join waitlist', 763, 232, 142, 54, c.lilac, flow.id),
      createCard('call', 'Call next', 962, 232, 142, 54, c.tint, flow.id),
      createCard('extra', 'Extra labs', 763, 334, 142, 54, c.lilac, flow.id),
      createCard('staffing', 'Confirm leads', 556, 334, 142, 54, c.wash, flow.id),
      createCard('offers', 'Send 14 offers', 352, 334, 142, 54, c.mint, flow.id),
      createCard('standby', '4 on standby', 962, 334, 142, 54, c.warning, flow.id),
      createCard('desk-task', '09:30\nOpen the desk', 352, 542, 214, 86, c.tint, pipeline.id, { laneId: 'desk' }),
      createCard('room-task', '10:10   /   14:10\nReport empty seats', 620, 542, 214, 86, c.mint, pipeline.id, {
        laneId: 'room',
      }),
      createCard('support-task', '16:00\nCollect loaned gear', 887, 542, 214, 86, c.lilac, pipeline.id, {
        laneId: 'support',
      }),
    ]
    const connections = [
      ['scan', 'lookup', BoardConnectorSite.Right, BoardConnectorSite.Left, 'Read'],
      ['lookup', 'reserved', BoardConnectorSite.Right, BoardConnectorSite.Left, 'Match'],
      ['reserved', 'admit', BoardConnectorSite.Right, BoardConnectorSite.Left, 'Yes'],
      ['scan', 'manual', BoardConnectorSite.Bottom, BoardConnectorSite.Top, 'No code'],
      ['manual', 'lookup', BoardConnectorSite.Right, BoardConnectorSite.Bottom, 'ID'],
      ['reserved', 'queue', BoardConnectorSite.Bottom, BoardConnectorSite.Top, 'No'],
      ['queue', 'call', BoardConnectorSite.Right, BoardConnectorSite.Left, 'Free'],
      ['queue', 'extra', BoardConnectorSite.Bottom, BoardConnectorSite.Top, 'Full'],
      ['extra', 'staffing', BoardConnectorSite.Left, BoardConnectorSite.Right, 'Funded'],
      ['staffing', 'offers', BoardConnectorSite.Left, BoardConnectorSite.Right, 'Ready'],
      ['extra', 'standby', BoardConnectorSite.Right, BoardConnectorSite.Left, 'Over cap'],
      ['call', 'admit', BoardConnectorSite.Top, BoardConnectorSite.Bottom, 'Present'],
    ] as const
    board.addElements([
      frame,
      notes,
      flow,
      pipeline,
      ...stickies,
      ...cards,
      ...connections.map(([from, to, startSite, endSite, label], index) =>
        createBoardConnectorElement({
          id: `relationship-${index}`,
          start: { kind: 'shapeSite', shapeId: from, connectionSiteId: startSite },
          end: { kind: 'shapeSite', shapeId: to, connectionSiteId: endSite },
          routing: 'orthogonal',
          routingMode: 'auto',
          style: {
            stroke: from === 'queue' || to === 'queue' ? c.violet : c.line,
            strokeWidth: 1.8,
            endMarker: { type: 'filledArrow' },
          },
          label: {
            id: `relationship-label-${index}`,
            content: label,
            style: { fill: { color: c.paper, opacity: 1 } },
          },
        }),
      ),
    ])
    return board.getId()
  }, [])

  const initialize = useCallback<IUniverCanvasProps['initialize']>(
    (univer, { mobile }) => {
      univer.registerPlugin(UniverBoardsPlugin)
      univer.registerPlugin(mobile ? UniverBoardsMobileUIPlugin : UniverBoardsUIPlugin)
      univer.registerPlugin(UniverBoardsLatexUIPlugin)

      const univerAPI = FUniver.newAPI(univer)
      const boardId = seedBoard(univerAPI)
      return {
        api: univerAPI,
        onRendered: () => {
          if (!mobile) return
          // The default 96px padding on each side leaves little room for the board on phones.
          const injector = univer.__getInjector()
          const canvas = injector.get(IRenderManagerService).getRenderUnitById(boardId)?.engine.getCanvasElement()
          const board = injector.get(IUniverInstanceService).getUnit<BoardModel>(boardId)
          if (!canvas || !board) return
          injector.get(BoardViewportService).fitContent(board, {
            viewportSize: { width: canvas.clientWidth, height: canvas.clientHeight },
            padding: 16,
          })
        },
      }
    },
    [seedBoard],
  )

  return <UniverCanvas theme={theme} darkMode={darkMode} initialize={initialize} locales={locales} />
}
