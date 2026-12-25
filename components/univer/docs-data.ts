import type {
  IBullet,
  IDocumentData,
  IParagraph,
  IParagraphStyle,
  ISectionBreak,
  ITable,
  ICustomTable,
  ITextRun,
  ITextStyle,
} from '@univerjs/core'
import {
  BooleanNumber,
  DashStyleType,
  DataStreamTreeTokenType,
  DocumentFlavor,
  HorizontalAlign,
  MODERN_DOCUMENT_WIDTH,
  ModernDocumentWidthMode,
  NamedStyleType,
  ObjectRelativeFromH,
  ObjectRelativeFromV,
  PRESET_LIST_TYPE,
  PresetListType,
  TableAlignmentType,
  TableRowHeightRule,
  TableSizeType,
  TableTextWrapType,
  VerticalAlignmentType,
} from '@univerjs/core'
import { palette as c, workshop } from './workshop'

export function createWorkshopDocument(
  documentFlavor: DocumentFlavor,
  viewWidth: number,
  mobile: boolean,
): Partial<IDocumentData> {
  const { name, sessions, requests, confirmed, waiting, locale, options } = workshop
  const isModern = documentFlavor === DocumentFlavor.MODERN
  // Reflow the continuous document on phones while keeping the print layout on A4.
  const narrow = isModern && viewWidth < 780
  const reflow = isModern && mobile
  // The mobile layout leaves 32px on each side. Fixed-width tables need to fit inside that column.
  const columnWidth = viewWidth - 64
  const compact = reflow && columnWidth < 382
  const pageWidth = isModern
    ? Math.min(MODERN_DOCUMENT_WIDTH[ModernDocumentWidthMode.MEDIUM], Math.max(528, viewWidth - 32))
    : 793.3333333333334
  const margin = narrow ? 66 : 74
  const cellInset = compact ? 3 : narrow ? 5 : 10
  const documentBuilder = {
    dataStream: '',
    paragraphs: [] as IParagraph[],
    textRuns: [] as ITextRun[],
    sectionBreaks: [] as ISectionBreak[],
    tables: [] as ICustomTable[],
    tableSource: {} as Record<string, ITable>,
  }

  const bodyText: ITextStyle = { ff: 'Arial', fs: 10.5, cl: { rgb: c.ink } }
  const mutedText: ITextStyle = { ...bodyText, fs: 9, cl: { rgb: c.muted } }
  const headingText: ITextStyle = {
    ...bodyText,
    fs: compact ? 13 : 15,
    bl: BooleanNumber.TRUE,
    cl: { rgb: c.emphasis },
  }
  const headingStyle: IParagraphStyle = {
    namedStyleType: NamedStyleType.HEADING_1,
    spaceAbove: { v: 18 },
    spaceBelow: { v: 10 },
  }

  function appendDocumentParagraph(
    text: string,
    textStyle: ITextStyle = bodyText,
    paragraphStyle: IParagraphStyle = {},
    bullet?: IBullet,
  ) {
    const start = documentBuilder.dataStream.length
    documentBuilder.dataStream += `${text}\r`
    if (text.length) documentBuilder.textRuns.push({ st: start, ed: start + text.length, ts: textStyle })
    documentBuilder.paragraphs.push({
      startIndex: documentBuilder.dataStream.length - 1,
      paragraphId: `guide-paragraph-${documentBuilder.paragraphs.length}`,
      paragraphStyle: { spaceBelow: { v: 10 }, ...paragraphStyle },
      ...(bullet ? { bullet } : {}),
    })
  }

  function appendDocumentPageBreak() {
    if (isModern) return
    appendDocumentParagraph(DataStreamTreeTokenType.PAGE_BREAK, bodyText, { spaceBelow: { v: 0 } })
  }

  function appendDocumentTable(id: string, rows: string[][], widths: number[]) {
    const tableWidth = widths.reduce((sum, width) => sum + width, 0)
    const scale = reflow ? Math.min(1, columnWidth / tableWidth) : 1
    const startIndex = documentBuilder.dataStream.length
    documentBuilder.dataStream += DataStreamTreeTokenType.TABLE_START
    rows.forEach((row, rowIndex) => {
      documentBuilder.dataStream += DataStreamTreeTokenType.TABLE_ROW_START
      row.forEach((cell) => {
        documentBuilder.dataStream += DataStreamTreeTokenType.TABLE_CELL_START
        appendDocumentParagraph(
          cell,
          {
            ...bodyText,
            fs: scale < 1 ? 9 : 10,
            bl: rowIndex === 0 ? BooleanNumber.TRUE : BooleanNumber.FALSE,
            cl: { rgb: rowIndex === 0 ? c.emphasis : c.ink },
          },
          { spaceBelow: { v: 0 } },
        )
        documentBuilder.sectionBreaks.push({
          sectionId: `guide-section-${documentBuilder.sectionBreaks.length}`,
          startIndex: documentBuilder.dataStream.length,
        })
        documentBuilder.dataStream += DataStreamTreeTokenType.SECTION_BREAK + DataStreamTreeTokenType.TABLE_CELL_END
      })
      documentBuilder.dataStream += DataStreamTreeTokenType.TABLE_ROW_END
    })
    documentBuilder.dataStream += DataStreamTreeTokenType.TABLE_END
    documentBuilder.tables.push({ startIndex, endIndex: documentBuilder.dataStream.length, tableId: id })
    const border = { color: { rgb: c.edge }, width: { v: 1 }, dashStyle: DashStyleType.SOLID }
    documentBuilder.tableSource[id] = {
      tableId: id,
      tableRows: rows.map((row, rowIndex) => ({
        tableCells: row.map(() => ({
          margin: { start: { v: cellInset }, end: { v: cellInset }, top: { v: 8 }, bottom: { v: 8 } },
          borderTop: border,
          borderBottom: border,
          borderLeft: border,
          borderRight: border,
          backgroundColor: { rgb: rowIndex === 0 ? c.tint : rowIndex % 2 ? c.paper : c.wash },
          vAlign: VerticalAlignmentType.CENTER,
        })),
        trHeight: { val: { v: 34 }, hRule: TableRowHeightRule.AT_LEAST },
        repeatHeaderRow: rowIndex === 0 ? BooleanNumber.TRUE : BooleanNumber.FALSE,
      })),
      tableColumns: widths.map((width) => ({ size: { type: TableSizeType.SPECIFIED, width: { v: width * scale } } })),
      align: TableAlignmentType.CENTER,
      indent: { v: 0 },
      textWrap: TableTextWrapType.NONE,
      position: {
        positionH: { relativeFrom: ObjectRelativeFromH.PAGE, posOffset: 0 },
        positionV: { relativeFrom: ObjectRelativeFromV.PAGE, posOffset: 0 },
      },
      dist: { distB: 0, distL: 0, distR: 0, distT: 0 },
      size: { type: TableSizeType.SPECIFIED, width: { v: tableWidth * scale } },
    }
    appendDocumentParagraph('')
  }

  const label = { ...mutedText, bl: BooleanNumber.TRUE, cl: { rgb: c.emphasis } }
  const section = (title: string) => appendDocumentParagraph(title, headingText, headingStyle)
  const subheading = (title: string) =>
    appendDocumentParagraph(
      title,
      { ...headingText, fs: 12, cl: { rgb: c.ink } },
      { ...headingStyle, namedStyleType: NamedStyleType.HEADING_2 },
    )
  const callout = (content: string) =>
    appendDocumentParagraph(
      content,
      { ...bodyText, cl: { rgb: c.emphasis }, it: BooleanNumber.TRUE },
      {
        indentStart: { v: 18 },
        spaceAbove: { v: 8 },
        spaceBelow: { v: 16 },
        borderLeft: { color: { rgb: c.line }, width: 2, padding: 10, dashStyle: DashStyleType.SOLID },
      },
    )
  appendDocumentParagraph(name, label)
  appendDocumentParagraph(
    'Workshop operations guide',
    { ...bodyText, fs: compact ? 16 : narrow ? 19 : 23, bl: BooleanNumber.TRUE },
    { namedStyleType: NamedStyleType.TITLE },
  )
  appendDocumentParagraph('Operations brief for room leads, instructors and check-in volunteers.', {
    ...bodyText,
    cl: { rgb: c.muted },
  })
  section('01    Room assignments')
  const stats: [string, ITextStyle][] = [
    ['We received ', bodyText],
    [`${requests} registrations`, { ...bodyText, bl: BooleanNumber.TRUE, cl: { rgb: c.emphasis } }],
    [`. We confirmed ${confirmed} places. The remaining `, bodyText],
    [`${waiting} requests`, { ...bodyText, bl: BooleanNumber.TRUE, bg: { rgb: c.tint } }],
    [' are on the waitlist for Sheets and Bases.', bodyText],
  ]
  let offset = documentBuilder.dataStream.length
  appendDocumentParagraph(stats.map(([v]) => v).join(''))
  documentBuilder.textRuns.pop()
  for (const [v, ts] of stats) {
    documentBuilder.textRuns.push({ st: offset, ed: offset + v.length, ts })
    offset += v.length
  }
  const schedule = [
    ['Time', 'Room', 'Session', 'Lead', 'Booked'],
    ...sessions.map((s) => [s.time, s.room, s.product + '   /   ' + s.title, s.lead, `${s.confirmed} / ${s.seats}`]),
  ]
  if (compact) {
    appendDocumentTable(
      'schedule',
      schedule.map(([time, room, session, lead, booked]) => [`${time} / ${room}`, `${session} / ${lead}`, booked]),
      [90, 204, 88],
    )
  } else {
    appendDocumentTable('schedule', schedule, narrow ? [54, 51, 162, 49, 66] : [80, 76, 265, 80, 97])
  }
  callout(
    "Hold each place until ten minutes after the session starts. Then call the next person on that session's list.",
  )
  appendDocumentParagraph(
    'Switch to the paged layout to check page breaks, headers and footers before printing.',
    mutedText,
  )
  appendDocumentPageBreak()
  section('02    Run of show')
  appendDocumentParagraph(
    'The room lead owns the count. The instructor runs the exercise. Keep one volunteer at the door until the waitlist closes.',
  )
  for (const [item, nestingLevel] of [
    ['09:00    Open the venue', 0],
    ['Test the projector, guest network and local copies of the sample files.', 1],
    ['Place the room sign at the door and check the seating plan.', 1],
    ['09:30    Open check-in', 0],
    ['Look up the group ID and mark each arrival separately.', 1],
    ['Record waitlist arrivals without handing out a seat number.', 1],
    ['10:00 and 14:00    Start the labs', 0],
    ['Show one complete example before teams start their own version.', 1],
    ['16:00    Collect files, feedback and borrowed equipment.', 0],
  ] as const)
    appendDocumentParagraph(
      item,
      bodyText,
      { spaceBelow: { v: 6 } },
      { listId: 'runbook', listType: PresetListType.ORDER_LIST, nestingLevel },
    )
  subheading('Opening checklist')
  for (const [item, listType] of [
    ['Each room has a named lead and a backup.', PresetListType.CHECK_LIST_CHECKED],
    ['A spare laptop can open the sample files offline.', PresetListType.CHECK_LIST_CHECKED],
    ['Verify the waitlist with the registration desk.', PresetListType.CHECK_LIST],
    ['Confirm the afternoon room layout with all three leads.', PresetListType.CHECK_LIST],
  ] as const)
    appendDocumentParagraph(item, bodyText, { spaceBelow: { v: 7 } }, { listId: 'check', listType, nestingLevel: 0 })
  appendDocumentPageBreak()
  section('03    Handling exceptions')
  appendDocumentParagraph(
    'Use the group ID in the incident log. Keep participant contact details at the registration desk.',
  )
  appendDocumentTable(
    'handoff',
    [
      ['Situation', 'First response', 'Owner'],
      ['Room full', 'Keep a separate queue for each session.', 'Registration'],
      ['Network outage', 'Open the local file pack on the spare device.', 'Support'],
      ['Session overrun', 'Move questions to the help desk.', 'Instructor'],
      ['Missing equipment', 'Check the loan register before closing.', 'Room lead'],
    ],
    narrow ? [94, 196, 92] : [140, 322, 136],
  )
  subheading('After the last session')
  for (const item of [
    'Compare actual attendance with confirmed seats by room.',
    'Count how many people moved off the waitlist.',
    'Collect one example project and one open question from each instructor.',
  ])
    appendDocumentParagraph(
      item,
      bodyText,
      {},
      { listId: 'wrap', listType: PresetListType.BULLET_LIST, nestingLevel: 0 },
    )
  appendDocumentPageBreak()
  section('04    Extra lab approvals')
  appendDocumentParagraph(
    `The materials budget has $${workshop.balance} left after the first six labs. A repeat session costs $${workshop.fee} for staffing, plus materials for each person who accepts a place.`,
  )
  subheading('Cost and capacity')
  appendDocumentTable(
    'options',
    [
      ['Plan', 'Admit', 'Waiting', 'New cost', 'Balance'],
      ...options.map((o) => [
        o.label,
        String(o.accepted),
        String(o.remaining),
        `$${o.cost}`,
        o.balance < 0 ? `−$${-o.balance}` : `$${o.balance}`,
      ]),
    ],
    narrow ? [100, 55, 66, 83, 78] : [174, 84, 100, 120, 120],
  )
  callout(
    'Nine Sheets places and five Bases places use the remaining funds. Covering the full waitlist needs another $29.',
  )
  subheading('Invitation order')
  for (const s of sessions.filter((session) => session.waiting > 0)) {
    appendDocumentParagraph(`${s.product}    /    ${s.lead}`, label)
    appendDocumentParagraph(
      `Invite the first ${s.extra} of ${s.waiting} people. Keep the remaining ${s.waiting - s.extra} on standby. Replace declined places from this list only.`,
    )
  }
  subheading('Sign-off')
  appendDocumentParagraph(
    'Record the revised room capacity and instructor approval. If the cost exceeds the balance, obtain a budget decision before issuing invitations.',
  )
  appendDocumentParagraph('Decision and next owner', label)
  appendDocumentParagraph('')
  documentBuilder.sectionBreaks.push({
    sectionId: `guide-section-${documentBuilder.sectionBreaks.length}`,
    startIndex: documentBuilder.dataStream.length,
  })
  documentBuilder.dataStream += DataStreamTreeTokenType.SECTION_BREAK

  function createSegmentBody(text: string, horizontalAlign: HorizontalAlign) {
    return {
      dataStream: `${text}\r\n`,
      textRuns: [{ st: 0, ed: text.length, ts: { ...mutedText, fs: 8 } }],
      paragraphs: [
        { paragraphId: 'guide-segment-paragraph', startIndex: text.length, paragraphStyle: { horizontalAlign } },
      ],
      sectionBreaks: [{ sectionId: 'guide-segment-section', startIndex: text.length + 1 }],
    }
  }

  const { dataStream, textRuns, paragraphs, sectionBreaks, tables, tableSource } = documentBuilder
  return {
    id: isModern ? 'brief-continuous' : 'brief-paged',
    title: name,
    locale,
    body: { dataStream, textRuns, paragraphs, sectionBreaks, tables },
    documentStyle: {
      documentFlavor,
      pageSize: {
        width: pageWidth,
        height: isModern ? 960 : 1122.6666666666667,
      },
      marginTop: isModern ? 34 : 64,
      marginBottom: 64,
      marginRight: margin,
      marginLeft: margin,
      marginHeader: 30,
      marginFooter: 30,
      defaultHeaderId: isModern ? '' : 'docs-header',
      defaultFooterId: isModern ? '' : 'docs-footer',
    },
    tableSource,
    lists: structuredClone(PRESET_LIST_TYPE),
    headers: isModern
      ? {}
      : {
          'docs-header': {
            headerId: 'docs-header',
            body: createSegmentBody(name, HorizontalAlign.LEFT),
          },
        },
    footers: isModern
      ? {}
      : {
          'docs-footer': {
            footerId: 'docs-footer',
            body: createSegmentBody('Operations brief    /    Internal review', HorizontalAlign.RIGHT),
          },
        },
    settings: { zoomRatio: reflow ? 1 : Math.min(1, (viewWidth - 32) / pageWidth) },
  }
}
