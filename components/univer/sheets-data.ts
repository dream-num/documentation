import type { ICellData, IWorkbookData, IWorksheetData } from '@univerjs/core'
import { BooleanNumber, BorderStyleTypes, CellValueType, HorizontalAlign, VerticalAlign } from '@univerjs/core'
import { palette as c, workshop } from './workshop'

const cell = (v: string | number, s = 'body', f?: string): ICellData => ({
  v,
  s,
  t: typeof v === 'number' ? CellValueType.NUMBER : CellValueType.STRING,
  ...(f ? { f } : {}),
})
const row = (values: string[], style = 'header') => Object.fromEntries(values.map((v, i) => [i, cell(v, style)]))
const merge = (r: number, startColumn: number, endColumn: number) => ({
  startRow: r,
  endRow: r,
  startColumn,
  endColumn,
})
const range = (startRow: number, endRow: number, column: number) => [
  { startRow, endRow, startColumn: column, endColumn: column, rangeType: 0 },
]
const highlight = (cfId: string, ranges: ReturnType<typeof range>, operator: string) => ({
  cfId,
  ranges,
  stopIfTrue: false,
  rule: {
    type: 'highlightCell',
    subType: 'number',
    operator,
    value: 0,
    style: { bg: { rgb: c.warning }, cl: { rgb: c.orange } },
  },
})

export function createWorkbook(mobile: boolean): Partial<IWorkbookData> {
  const { sessions, seats, requests, confirmed, waiting, locale, name, balance, fee, options } = workshop
  const planName = 'Seat plan'
  const bookingsName = 'Bookings'
  const budgetName = 'Budget'
  const body = {
    ff: 'Arial',
    fs: 10,
    cl: { rgb: c.ink },
    bg: { rgb: c.paper },
    vt: VerticalAlign.MIDDLE,
    pd: { l: 9, r: 9, t: 2, b: 2 },
    bd: { b: { s: BorderStyleTypes.THIN, cl: { rgb: c.edge } } },
  }
  const emphasis = { ...body, cl: { rgb: c.emphasis }, bg: { rgb: c.wash } }
  const number = { ...body, ht: HorizontalAlign.RIGHT, n: { pattern: '#,##0' } }
  const input = { ...number, cl: { rgb: c.docs }, bg: { rgb: c.wash }, bl: BooleanNumber.TRUE }
  const kpi = { ...emphasis, fs: 16, bl: BooleanNumber.TRUE, ht: HorizontalAlign.CENTER, bg: { rgb: c.paper } }
  const money = { ...number, n: { pattern: '"$"#,##0.00' } }
  const styles = {
    body,
    number,
    input,
    money,
    title: { ...body, fs: 15, bl: BooleanNumber.TRUE, cl: { rgb: c.ink } },
    hint: { ...body, fs: 9, cl: { rgb: c.muted }, bg: { rgb: c.wash } },
    header: { ...emphasis, bl: BooleanNumber.TRUE, bg: { rgb: c.tint } },
    centered: { ...body, ht: HorizontalAlign.CENTER },
    kpi,
    capacity: { ...kpi, cl: { rgb: c.ink } },
    confirmed: { ...kpi, cl: { rgb: c.teal } },
    waiting: { ...kpi, cl: { rgb: c.violet } },
    label: { ...body, fs: 9, ht: HorizontalAlign.CENTER, cl: { rgb: c.muted } },
    percent: { ...number, n: { pattern: '0%' }, cl: { rgb: c.emphasis } },
    projection: {
      ...body,
      bl: BooleanNumber.TRUE,
      cl: { rgb: c.emphasis },
      bg: { rgb: c.tint },
      ht: HorizontalAlign.CENTER,
    },
    projectedRate: {
      ...number,
      n: { pattern: '0%' },
      bl: BooleanNumber.TRUE,
      cl: { rgb: c.emphasis },
      bg: { rgb: c.tint },
      ht: HorizontalAlign.CENTER,
    },
    projectedCost: {
      ...money,
      bl: BooleanNumber.TRUE,
      cl: { rgb: c.emphasis },
      bg: { rgb: c.tint },
      ht: HorizontalAlign.CENTER,
    },
    total: { ...money, bl: BooleanNumber.TRUE, cl: { rgb: c.emphasis }, bg: { rgb: c.tint } },
    ...Object.fromEntries(sessions.map((s) => [s.product, { ...body, cl: { rgb: s.color }, bl: BooleanNumber.TRUE }])),
  }
  function sheet(
    id: string,
    label: string,
    widths: number[],
    title: string,
    hint: string,
    headers: string[],
    head: number,
    tabColor: string,
  ): Partial<IWorksheetData> & Pick<IWorksheetData, 'cellData' | 'rowData' | 'mergeData'> {
    // Leave room to pan the grid when a phone rotates to landscape.
    const frozenRows = mobile ? 1 : head + 1
    return {
      id,
      name: label,
      tabColor,
      columnCount: 18,
      defaultRowHeight: 30,
      defaultColumnWidth: 96,
      zoomRatio: 1,
      freeze: { startRow: frozenRows, startColumn: 0, xSplit: 0, ySplit: frozenRows },
      showGridlines: BooleanNumber.FALSE,
      rowHeader: { width: 36 },
      columnHeader: { height: 22 },
      columnData: Object.fromEntries(widths.map((w, i) => [i, { w }])),
      rowData: { 0: { h: 40 }, 1: { h: 28 }, [head - 1]: { h: 8 }, [head]: { h: 32 } },
      mergeData: [merge(0, 0, widths.length - 1), merge(1, 0, widths.length - 1)],
      cellData: { 0: { 0: cell(title, 'title') }, 1: { 0: cell(hint, 'hint') }, [head]: row(headers) },
    }
  }
  const plan = sheet(
    'plan',
    planName,
    [126, 100, 118, 113, 130, 123, 134, 143],
    'Workshop registration',
    'Change a seat limit in column D or edit group sizes in Bookings. Confirmed places and the waitlist update automatically.',
    ['Session', 'Room', 'Start', 'Seats', 'Requests', 'Confirmed', 'Waitlist', 'Fill rate'],
    5,
    c.line,
  )
  const summary = [
    [seats, 'Total seats', 'capacity', '=SUM(D7:D12)'],
    [requests, 'Registrations', 'kpi', '=SUM(E7:E12)'],
    [confirmed, 'Confirmed', 'confirmed', '=SUM(F7:F12)'],
    [waiting, 'On waitlist', 'waiting', '=SUM(G7:G12)'],
  ] as const
  plan.rowData[2] = { h: 35 }
  plan.rowData[3] = { h: 22 }
  plan.cellData[2] = {}
  plan.cellData[3] = {}
  summary.forEach(([value, label, style, f], i) => {
    const col = i * 2
    plan.mergeData.push(merge(2, col, col + 1), merge(3, col, col + 1))
    plan.cellData[2][col] = cell(value, style, f)
    plan.cellData[3][col] = cell(label, 'label')
  })
  const bookings = sheet(
    'bookings',
    bookingsName,
    [128, 122, 148, 134, 125, 130, 172],
    'Registration log',
    'Filter a channel or sort groups by size. Each row feeds the seat plan.',
    ['Group ID', 'Session', 'Channel', 'Contact', 'People', 'Booked', 'Equipment'],
    3,
    c.teal,
  )
  const budget = sheet(
    'budget',
    budgetName,
    [171, 133, 126, 126, 134, 125, 146],
    'Materials budget',
    'Edit the unit price and fixed costs. Attendance comes from the seat plan. All amounts in USD.',
    ['Session', 'Confirmed', 'Unit cost', 'Fixed', 'Estimate', 'Cap', 'Balance'],
    3,
    c.violet,
  )
  const model = sheet(
    'expansion',
    'Extra labs',
    [128, 112, 124, 126, 121, 115, 130, 129],
    'Extra lab simulator',
    'Edit the blue seat counts and staffing fees. Materials are charged only for confirmed places. Each lab has its own waitlist.',
    ['Session', 'Waitlist', 'Add seats', 'Admitted', 'Still waiting', 'Unit cost', 'Staff fee', 'New spend'],
    3,
    c.green,
  )
  const groups = ['Alex', 'Chen', 'Nora', 'Ren', 'Anya', 'Ray']
  sessions.forEach((s, i) => {
    const r = i + 7
    plan.cellData[r - 1] = {
      0: cell(s.product, s.product),
      1: cell(s.room, 'centered'),
      2: cell(Number(s.time.slice(0, 2)) / 24, 'time'),
      3: cell(s.seats, 'input'),
      4: cell(s.requests, 'number', `=SUMIF('${bookingsName}'!$B$5:$B$40,A${r},'${bookingsName}'!$E$5:$E$40)`),
      5: cell(s.confirmed, 'number', `=MIN(D${r},E${r})`),
      6: cell(s.waiting, 'number', `=MAX(E${r}-D${r},0)`),
      7: cell(s.confirmed / s.seats, 'percent', `=IFERROR(F${r}/D${r},0)`),
    }
    groups.forEach((contact, j) => {
      const n = i * 6 + j
      const people = Math.floor(s.requests / 6) + (j < s.requests % 6 ? 1 : 0)
      bookings.cellData[4 + n] = {
        0: cell('REG-' + (101 + n)),
        1: cell(s.product, s.product),
        2: cell(['Community', 'Partner', 'Website'][j % 3]),
        3: cell(contact),
        4: cell(people, 'input'),
        5: cell(46180 + (n % 10), 'date'),
        6: cell(j % 3 ? 'Own device' : 'Loan kit'),
      }
    })
    const b = i + 5
    const { unitCost: cost, fixedCost: fixed, limit, forecast } = s
    model.cellData[b - 1] = {
      0: cell(s.product, s.product),
      1: cell(s.waiting, 'number', `='${planName}'!G${r}`),
      2: cell(s.extra, 'input'),
      3: cell(s.extra, 'number', `=MIN(B${b},MAX(0,INT(C${b})))`),
      4: cell(s.waiting - s.extra, 'number', `=B${b}-D${b}`),
      5: cell(cost, 'money', `='${budgetName}'!C${b}`),
      6: cell(fee, 'input'),
      7: cell(s.extra ? s.extra * cost + fee : 0, 'money', `=IF(D${b}>0,D${b}*F${b}+G${b},0)`),
    }
    budget.cellData[b - 1] = {
      0: cell(s.product, s.product),
      1: cell(s.confirmed, 'number', `='${planName}'!F${r}`),
      2: cell(cost, 'input'),
      3: cell(fixed, 'input'),
      4: cell(forecast, 'money', `=B${b}*C${b}+D${b}`),
      5: cell(limit, 'input'),
      6: cell(limit - forecast, 'money', `=F${b}-E${b}`),
    }
  })
  budget.cellData[10] = { 0: cell('Total', 'header'), 1: cell(confirmed, 'header', '=SUM(B5:B10)') }
  for (const [i, col] of ['D', 'E', 'F', 'G'].entries()) {
    const index = i + 3
    const total = sessions.reduce((sum, _, j) => sum + Number(budget.cellData[j + 4][index].v), 0)
    budget.cellData[10][index] = cell(total, 'total', `=SUM(${col}5:${col}10)`)
  }
  const proposal = options[1]
  model.cellData[10] = {
    0: cell('Proposed', 'header'),
    1: cell(waiting, 'header', '=SUM(B5:B10)'),
    2: cell(proposal.accepted, 'header', '=SUM(C5:C10)'),
    3: cell(proposal.accepted, 'header', '=SUM(D5:D10)'),
    4: cell(proposal.remaining, 'header', '=SUM(E5:E10)'),
    5: cell('', 'header'),
    6: cell('', 'header'),
    7: cell(proposal.cost, 'total', '=SUM(H5:H10)'),
  }
  model.cellData[12] = row(['Budget left', '', 'Extra costs', '', 'After labs', '', 'Waitlist cleared', ''], 'label')
  model.cellData[13] = {
    0: cell(balance, 'projectedCost', `='${budgetName}'!G11`),
    2: cell(proposal.cost, 'projectedCost', '=H11'),
    4: cell(proposal.balance, 'projectedCost', '=A14-C14'),
    6: cell(proposal.accepted / waiting, 'projectedRate', '=IFERROR(D11/B11,0)'),
  }
  plan.cellData[13] = row(['Extra labs', '', 'New places', '', 'Still waiting', '', 'Budget left', ''], 'label')
  plan.cellData[14] = {
    0: cell(2, 'projection', `=COUNTIF('Extra labs'!D5:D10,">0")`),
    2: cell(proposal.accepted, 'projection', "='Extra labs'!D11"),
    4: cell(proposal.remaining, 'projection', "='Extra labs'!E11"),
    6: cell(proposal.balance, 'projectedCost', "='Extra labs'!E14"),
  }
  for (const col of [0, 2, 4, 6]) {
    model.mergeData.push(merge(12, col, col + 1), merge(13, col, col + 1))
    plan.mergeData.push(merge(13, col, col + 1), merge(14, col, col + 1))
  }
  plan.rowData[12] = { h: 10 }
  plan.rowData[13] = { h: 24 }
  plan.cellData[15] = {
    0: cell(
      'Model a second run in Extra labs. The proposal uses available funds without changing the original bookings.',
      'hint',
    ),
  }
  plan.mergeData.push(merge(15, 0, 7))

  const sheets = { plan, expansion: model, budget, bookings }
  // Allow the final cells to scroll above the floating keyboard and menu buttons on mobile.
  const spareRows = mobile ? 3 : 0
  for (const worksheet of Object.values(sheets)) {
    worksheet.rowCount = Math.max(...Object.keys(worksheet.cellData).map(Number)) + 1 + spareRows
  }

  return {
    name,
    locale,
    sheetOrder: ['plan', 'expansion', 'budget', 'bookings'],
    sheets,
    styles: {
      ...styles,
      time: { ...body, n: { pattern: 'hh:mm' }, ht: HorizontalAlign.CENTER },
      date: { ...body, n: { pattern: 'mmm d' }, ht: HorizontalAlign.CENTER },
    },
    resources: [
      {
        name: 'SHEET_CONDITIONAL_FORMATTING_PLUGIN',
        data: JSON.stringify({
          plan: [
            {
              cfId: 'fill-rate',
              ranges: range(6, 11, 7),
              stopIfTrue: false,
              rule: {
                type: 'dataBar',
                isShowValue: true,
                config: {
                  min: { type: 'num', value: 0 },
                  max: { type: 'num', value: 1 },
                  isGradient: false,
                  positiveColor: c.bar,
                  nativeColor: c.red,
                },
              },
            },
            highlight('queue', range(6, 11, 6), 'greaterThan'),
            highlight('shortfall', range(14, 14, 6), 'lessThan'),
          ],
          expansion: [
            highlight('gap', range(13, 13, 4), 'lessThan'),
            highlight('pending', range(4, 9, 4), 'greaterThan'),
          ],
          budget: [highlight('over-budget', range(4, 10, 6), 'lessThan')],
        }),
      },
      {
        name: 'SHEET_DATA_VALIDATION_PLUGIN',
        data: JSON.stringify({
          plan: [
            {
              uid: 'room',
              type: 'list',
              formula1: 'A,B,C',
              formula2: [c.tint, c.mint, c.lilac].join(','),
              ranges: range(6, 11, 1),
            },
          ],
        }),
      },
    ],
  }
}
