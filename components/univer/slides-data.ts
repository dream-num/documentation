import type { IChartResourceSnapshot } from '@univerjs-pro/engine-chart'
import type { ISlideData, ISlidePage, ISlideShapeElement } from '@univerjs-pro/slides'
import { ChartTypeBits } from '@univerjs-pro/engine-chart'
import {
  ShapeFillEnum,
  ShapeLineTypeEnum,
  ShapeTextAutoFitType,
  ShapeTextWrapType,
  ShapeTypeEnum,
} from '@univerjs-pro/engine-shape'
import { PageElementTypeEnum, PageTypeEnum, SlideBackgroundTypeEnum } from '@univerjs-pro/slides'
import { palette as c, workshop } from './workshop'

function label(
  id: string,
  text: string,
  left: number,
  top: number,
  width: number,
  height: number,
  fontSize: number,
  color: string = c.ink,
  bold = false,
): ISlideShapeElement {
  return {
    id,
    type: PageElementTypeEnum.Shape,
    transform: { left, top, width, height, rotation: 0 },
    shapeData: {
      shapeType: ShapeTypeEnum.Rect,
      isTextBox: true,
      fill: { fillType: ShapeFillEnum.NoFill },
      stroke: { lineStrokeType: ShapeLineTypeEnum.NoLine },
      textRectPadding: { left: 0, top: 0, right: 0, bottom: 0 },
      shapeText: {
        isHorizontal: true,
        isRichText: false,
        text,
        color,
        fontFamily: 'Arial',
        fontSize,
        bold,
        autoFitType: ShapeTextAutoFitType.NormAutoFit,
        textWrap: ShapeTextWrapType.Square,
      },
    },
  }
}
function bar(
  id: string,
  left: number,
  top: number,
  width: number,
  height: number,
  fill: string,
  circle = false,
): ISlideShapeElement {
  return {
    id,
    type: PageElementTypeEnum.Shape,
    transform: { left, top, width, height, rotation: 0 },
    shapeData: {
      shapeType: circle ? ShapeTypeEnum.Ellipse : ShapeTypeEnum.Rect,
      fill: { fillType: ShapeFillEnum.SolidFill, color: fill },
      stroke: { lineStrokeType: ShapeLineTypeEnum.NoLine },
    },
  }
}
function slide(id: string, title: string, subtitle: string, foot: string, content: ISlideShapeElement[]): ISlidePage {
  const items = [
    label(id + '-title', title, 32, 32, 776, 55, id === 'cover' ? 32 : 25, c.ink, true),
    label(id + '-subtitle', subtitle, 42, 93, 756, 36, 13, c.muted),
    ...content,
    bar(id + '-rule', 44, 412, 752, 1, c.edge),
    label(id + '-footer', foot, 40, 424, 760, 24, 11, c.emphasis, true),
  ]
  return {
    id,
    pageType: PageTypeEnum.Slide,
    name: title,
    background: { type: SlideBackgroundTypeEnum.Solid, color: c.paper },
    elementOrder: items.map((e) => e.id),
    elements: Object.fromEntries(items.map((e) => [e.id, e])),
  }
}

export function createSlides(viewWidth: number, viewHeight: number, mobile: boolean): ISlideData {
  const { locale, name, sessions, requests, seats, confirmed, waiting, options } = workshop
  const cover = slide(
    'cover',
    name,
    `${requests} registrations across six labs   /   ${confirmed} confirmed   /   ${waiting} waiting`,
    'Confirmed seats by session   /   Morning 10:00   +   Afternoon 14:00',
    [
      ...[0, 1, 2, 3].map((i) => bar('grid-' + i, 44, 159 + i * 60, 752, 1, c.edge)),
      ...sessions.flatMap((s, i) => {
        const x = 60 + i * 124
        const h = s.confirmed * 2.5
        return [
          bar(s.product + '-bar', x + 17, 339 - h, 66, h, c.tint),
          bar(s.product + '-top', x + 17, 339 - h, 66, 3, s.color),
          label(s.product + '-number', String(s.confirmed), x, 306 - h, 100, 30, 17, c.ink, true),
          label(s.product, s.product, x - 10, 354, 120, 26, 13, s.color, true),
        ]
      }),
    ],
  )
  const chart = slide(
    'demand',
    'Where do we need more seats?',
    `The venue has ${seats} seats, but the busiest sessions are full.`,
    'Select the chart and edit the source data to test a larger room.',
    [],
  )
  chart.elementOrder.push('attendance-chart')
  chart.elements['attendance-chart'] = {
    id: 'attendance-chart',
    type: PageElementTypeEnum.Chart,
    chartId: 'attendance',
    transform: { left: 54, top: 140, width: 732, height: 256, rotation: 0 },
  }
  const attendance: IChartResourceSnapshot = {
    id: 'attendance',
    dataSourceId: 'reservations',
    chartType: ChartTypeBits.Column,
    context: {
      header: { band: { startOffset: 0, endOffset: 0 } },
      chartContext: { categoryIndexes: [0], seriesIndexes: [1, 2] },
    },
    style: {
      palette: [c.line, c.outline],
      fontFamily: 'Arial',
      fontSize: 12,
      backgroundColor: c.paper,
      borderWidth: 0,
    },
  }
  const timetable = slide(
    'schedule',
    'Room assignments',
    'Three rooms run in parallel. The room lead signs off before each lab.',
    'Edit the table if a session moves to another room.',
    [],
  )
  const flow = slide(
    'flow',
    'Releasing a reserved seat',
    'The room lead updates the roster before volunteers call the next name.',
    'Edit a SmartArt node to adapt the handoff to your team.',
    [
      label(
        'time',
        '10:10   /   14:10      Release unclaimed seats ten minutes after the start.',
        38,
        319,
        764,
        36,
        14,
        c.teal,
        true,
      ),
    ],
  )
  const costs = slide(
    'costs',
    'What does a second run cost?',
    `Each new session costs $${workshop.fee} to staff. Materials cost $7 per Sheets seat and $8 per Bases seat.`,
    'The two rooms share one budget. A seat only incurs material costs once accepted.',
    options.slice(1).flatMap((o, i) => {
      const y = 150 + i * 119
      return [
        label('plan-' + i, `${o.label}     /     ${o.accepted} places`, 46, y, 335, 35, 15, c.ink, true),
        bar('materials-' + i, 75, y + 46, o.materials * 2.48, 48, c.tint),
        label(
          'material-value-' + i,
          `Materials   $${o.materials}`,
          75,
          y + 46,
          o.materials * 2.48,
          48,
          14,
          c.emphasis,
          true,
        ),
        bar('staff-' + i, 75 + o.materials * 2.48, y + 46, o.staffing * 2.48, 48, c.mint),
        label(
          'staff-value-' + i,
          `Staff   $${o.staffing}`,
          75 + o.materials * 2.48,
          y + 46,
          o.staffing * 2.48,
          48,
          14,
          c.teal,
          true,
        ),
        label('total-' + i, `$${o.cost}`, 645, y + 46, 111, 48, 22, i === 0 ? c.emphasis : c.orange, true),
      ]
    }),
  )
  const scenarios = slide(
    'scenarios',
    'How many invitations can we send?',
    `We have $${workshop.balance} left. The full waitlist would cost $${options[2].cost}.`,
    'Approve the middle option now, or request more funding before sending all 18 offers.',
    [
      label(
        'shortfall',
        'Four more places would require $29 in additional funding.',
        50,
        347,
        740,
        44,
        14,
        c.orange,
        true,
      ),
    ],
  )
  const decision = slide(
    'actions',
    'Open 14 more places',
    'Invite people in check-in order once both instructors confirm the extra sessions.',
    'Next step   /   Share the revised list with the registration desk.',
    sessions
      .filter((s) => s.waiting)
      .flatMap((s, i) => {
        const x = 44 + i * 388
        return [
          bar(s.product + '-wash', x, 155, 364, 213, c.wash),
          bar(s.product + '-line', x, 155, 364, 3, s.color),
          label(s.product + '-name', s.product, x, 177, 364, 32, 16, s.color, true),
          label(s.product + '-queue', '+' + s.extra, x, 215, 364, 74, 40, c.ink, true),
          label(
            s.product + '-owner',
            `${s.lead}   /   Room ${s.room}   /   ${s.waiting - s.extra} still waiting`,
            x,
            301,
            364,
            30,
            13,
            c.muted,
          ),
        ]
      }),
  )
  const slides = [cover, chart, timetable, flow, costs, scenarios, decision]
  return {
    id: 'workshop-briefing',
    name,
    appVersion: '1.7.0',
    rev: 1,
    locale,
    defaultPageSize: { width: 840, height: 472.5 },
    slideOrder: slides.map((s) => s.id),
    activeSlideId: 'cover',
    // Reserve space for the filmstrip, rulers, notes and ribbon.
    zoomRatio: Math.max(
      0.1,
      Math.min(0.83, (viewWidth - (mobile ? 36 : 354)) / 840, (viewHeight - (mobile ? 88 : 274)) / 472.5),
    ),
    slides: Object.fromEntries(slides.map((s) => [s.id, s])),
    resources: [
      {
        name: 'SLIDE_CHART_PLUGIN',
        data: JSON.stringify({
          charts: { attendance },
          dataSources: {
            reservations: {
              id: 'reservations',
              name: 'Registration',
              values: [['Session', 'Requests', 'Seats'], ...sessions.map((s) => [s.product, s.requests, s.seats])],
            },
          },
        }),
      },
    ],
  }
}
