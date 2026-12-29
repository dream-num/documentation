'use client'

import { UniverBasesPlugin } from '@univerjs-pro/bases'
import { UniverBasesMobileUIPlugin, UniverBasesUIPlugin } from '@univerjs-pro/bases-ui'
import BasesUIEnUS from '@univerjs-pro/bases-ui/locale/en-US'
import BasesEnUS from '@univerjs-pro/bases/locale/en-US'
import EmbedUnitUIEnUS from '@univerjs-pro/embed-unit-ui/locale/en-US'
import { mergeLocales } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { useCallback } from 'react'
import type { IEditorProps, IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { palette, workshop } from './workshop'
import '@univerjs-pro/bases-ui/lib/index.css'
import '@univerjs-pro/embed-unit-ui/lib/index.css'
import '@univerjs-pro/bases/facade'
import '@univerjs-pro/bases-ui/facade'

const locales = mergeLocales(BasesEnUS, BasesUIEnUS, EmbedUnitUIEnUS)

export default function BasesDemo({ theme, darkMode }: IEditorProps) {
  const seedBase = useCallback((univerAPI: ReturnType<typeof FUniver.newAPI>) => {
    const { name, sessions } = workshop
    const field = univerAPI.Enum.BaseFieldType
    const now = Date.now()
    const today = new Date(now)
    const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset).getTime()
    const base = univerAPI.createBase({
      id: 'workshop-operations',
      name,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      tables: {},
      tableOrder: [],
    })
    const table = base.insertTable('Production plan', { primaryFieldName: 'Task' })
    const status = table.addField('Stage', field.SingleSelect, {
      field: {
        config: {
          options: [
            { id: 'todo', name: 'Planned', color: 'blue' },
            { id: 'doing', name: 'In progress', color: 'purple' },
            { id: 'done', name: 'Ready', color: 'green' },
          ],
        },
        defaultValue: 'todo',
      },
    })
    const owner = table.addField('Owner', field.Text)
    const category = table.addField('Lab', field.SingleSelect, {
      field: {
        config: {
          options: sessions.map((s, i) => ({
            id: s.product,
            name: s.product,
            color: ['green', 'blue', 'orange', 'teal', 'purple', 'red'][i],
          })),
        },
      },
    })
    const progressName = 'Progress'
    const progress = table.addField(progressName, field.Progress, { field: { config: { color: palette.line } } })
    const startDate = table.addField('Start', field.Date)
    const endDate = table.addField('Due', field.Date)
    const hoursName = 'Hours'
    const hours = table.addField(hoursName, field.Number, { field: { config: { pattern: '0', decimalPlaces: 0 } } })
    const formulaName = table.getFormulaName()
    const remaining = table.addField('Hours left', field.Formula, {
      field: {
        config: {
          formula: `=ROUND(${formulaName}[[#This Row],[${hoursName}]]*(1-${formulaName}[[#This Row],[${progressName}]]/100),1)`,
        },
      },
      externalReferences: [],
    })
    const tags = table.addField('Needs', field.MultiSelect, {
      field: {
        config: {
          options: [
            { id: 'files', name: 'Files', color: 'blue' },
            { id: 'room', name: 'Room', color: 'purple' },
            { id: 'staff', name: 'Staff', color: 'green' },
          ],
        },
      },
    })
    const rating = table.addField('Priority', field.Rating, { field: { config: { min: 1, max: 5 } } })
    const approved = table.addField('Reviewed', field.Checkbox)
    const reference = table.addField('SDK guide', field.Link)
    const tasks = [
      [0, 'Schedule an extra lab', ['room', 'staff'], 0, 5, 4],
      [3, 'Review six waitlist requests', ['staff'], 60, 5, 5],
      [2, 'Check projector resolution', ['room'], 100, 3, 2],
      [1, 'Print handouts', ['files'], 0, 3, 2],
      [4, 'Map the check-in queue', ['room', 'staff'], 75, 4, 8],
      [5, 'Proof the visitor guide', ['files'], 100, 4, 4],
      [3, 'Assign a second host', ['staff', 'room'], 0, 5, 2],
      [0, 'Test budget formulas', ['files'], 45, 4, 6],
      [1, 'Approve the duty roster', ['staff'], 100, 4, 3],
      [4, 'Run a volunteer briefing', ['staff'], 0, 3, 3],
      [2, 'Rehearse the opening', ['files', 'room'], 35, 5, 5],
      [5, 'Check the print margins', ['files'], 100, 3, 2],
    ] as const
    table.addRecords(
      tasks.map(([i, task, needs, value, priority, estimate], j) => {
        const s = sessions[i]
        const due = (value === 100 ? -5 : value === 0 ? 5 : 1) + Math.floor(j / 3)
        return {
          values: {
            [table.getPrimaryFieldId()]: task,
            [status.getId()]: value === 100 ? 'done' : value ? 'doing' : 'todo',
            [owner.getId()]: s.lead,
            [category.getId()]: s.product,
            [progress.getId()]: value,
            [startDate.getId()]: day(due - 4),
            [endDate.getId()]: day(due),
            [tags.getId()]: [...needs],
            [rating.getId()]: priority,
            [hours.getId()]: estimate,
            [approved.getId()]: value === 100,
            [reference.getId()]: { text: s.product, url: `https://docs.univer.ai/guides/${s.product.toLowerCase()}` },
          },
        }
      }),
    )
    const grid = table.getViews()[0]
    grid.setName('All tasks')
    grid.setFieldWidth(table.getPrimaryFieldId(), 242)
    for (const column of [status, owner, category, progress, hours, remaining]) grid.setFieldWidth(column.getId(), 110)
    grid.setFieldWidth(remaining.getId(), 138)
    grid.setFieldWidth(tags.getId(), 175)
    const board = table.createView('Kanban', univerAPI.Enum.BaseViewType.Kanban, {
      view: {
        config: {
          groupFieldId: status.getId(),
          cardLayout: 'compose',
          showFieldNames: true,
          card: {
            titleFieldId: table.getPrimaryFieldId(),
            coverFieldId: null,
            fieldIds: [category.getId(), owner.getId(), progress.getId(), endDate.getId()],
          },
        },
      },
    })
    const unfinished = table.createView('Open by priority', univerAPI.Enum.BaseViewType.Grid)
    unfinished.setFilter({
      conjunction: univerAPI.Enum.BaseFilterConjunction.AND,
      conditions: [{ fieldId: status.getId(), operator: univerAPI.Enum.BaseFilterOperator.IS_NOT, operand: 'done' }],
    })
    unfinished.setSort([{ fieldId: rating.getId(), direction: univerAPI.Enum.BaseSortDirection.DESC }])
    table.createView('Calendar', univerAPI.Enum.BaseViewType.Calendar, {
      view: {
        config: {
          startDateFieldId: startDate.getId(),
          endDateFieldId: endDate.getId(),
          titleFieldId: table.getPrimaryFieldId(),
          colorFieldId: category.getId(),
          mode: 'month',
          displayColor: { type: 'selectField', fieldId: category.getId() },
        },
      },
    })
    table.createView('Timeline', univerAPI.Enum.BaseViewType.Gantt, {
      view: {
        config: {
          startDateFieldId: startDate.getId(),
          endDateFieldId: endDate.getId(),
          titleFieldId: table.getPrimaryFieldId(),
          progressFieldId: progress.getId(),
          scale: 'week',
          leftPaneWidth: 260,
          showTodayLine: true,
          showWeekend: true,
          displayColor: { type: 'selectField', fieldId: category.getId() },
        },
      },
    })
    table.createView('Gallery', univerAPI.Enum.BaseViewType.Gallery, {
      view: {
        config: {
          coverFieldId: null,
          cardLayout: 'compose',
          showFieldNames: true,
          cardSize: 'medium',
          card: {
            titleFieldId: table.getPrimaryFieldId(),
            coverFieldId: null,
            fieldIds: [category.getId(), tags.getId(), rating.getId(), approved.getId()],
          },
        },
      },
    })

    const equipment = base.insertTable('Room checklist', { primaryFieldName: 'Equipment' })
    const room = equipment.addField('Room', field.Text)
    const lead = equipment.addField('Owner', field.Text)
    const cost = equipment.addField('Rental', field.Currency, {
      field: { config: { currencySymbol: '$', decimalPlaces: 2 } },
    })
    const ready = equipment.addField('Tested', field.Checkbox)
    const kits = ['Spare laptops', 'Printer', 'Projector', 'Check-in tablet', 'Drawing tablets', 'Scanner']
    equipment.addRecords(
      sessions.map((s, i) => ({
        values: {
          [equipment.getPrimaryFieldId()]: kits[i],
          [room.getId()]: s.room,
          [lead.getId()]: s.lead,
          [cost.getId()]: [80, 45, 55, 35, 60, 28][i],
          [ready.getId()]: i !== 0 && i !== 4,
        },
      })),
    )
    const booking = base.insertTable('Extra labs', { primaryFieldName: 'Lab' })
    const teacher = booking.addField('Lead', field.Text)
    const queue = booking.addField('Waitlist', field.Number)
    const proposed = booking.addField('Proposed', field.Number)
    const perSeat = booking.addField('Per seat', field.Currency, {
      field: { config: { currencySymbol: '$', decimalPlaces: 2 } },
    })
    const staffing = booking.addField('Staff fee', field.Currency, {
      field: { config: { currencySymbol: '$', decimalPlaces: 2 } },
    })
    const ref = (label: string) => `${booking.getFormulaName()}[[#This Row],[${label}]]`
    const filled = `MAX(0,MIN(${ref('Proposed')},${ref('Waitlist')}))`
    booking.addField('Cost (USD)', field.Formula, {
      field: { config: { formula: `=IF(${filled}>0,${filled}*${ref('Per seat')}+${ref('Staff fee')},0)` } },
      externalReferences: [],
    })
    booking.addField('Still waiting', field.Formula, {
      field: { config: { formula: `=${ref('Waitlist')}-${filled}` } },
      externalReferences: [],
    })
    booking.addRecords(
      sessions.map((s) => ({
        values: {
          [booking.getPrimaryFieldId()]: s.product,
          [teacher.getId()]: s.lead,
          [queue.getId()]: s.waiting,
          [proposed.getId()]: s.extra,
          [perSeat.getId()]: s.unitCost,
          [staffing.getId()]: workshop.fee,
        },
      })),
    )
    const gridPlan = booking.getViews()[0]
    gridPlan.setFieldWidth(booking.getPrimaryFieldId(), 125)
    for (const column of [teacher, queue, proposed, perSeat, staffing]) gridPlan.setFieldWidth(column.getId(), 114)
    return { tableId: table.getId(), viewId: board.getId() }
  }, [])

  const initialize = useCallback<IUniverCanvasProps['initialize']>(
    (univer, { mobile }) => {
      univer.registerPlugin(UniverBasesPlugin)
      univer.registerPlugin(mobile ? UniverBasesMobileUIPlugin : UniverBasesUIPlugin, { workbench: { route: false } })

      const univerAPI = FUniver.newAPI(univer)
      const result = seedBase(univerAPI)
      return {
        api: univerAPI,
        onRendered: async () => {
          const baseUI = univerAPI.getBaseUI()
          await baseUI.activateTable(result.tableId)
          await baseUI.activateView(result.viewId)
          if (!mobile) baseUI.closeLeftSidebar()
        },
      }
    },
    [seedBase],
  )

  return <UniverCanvas theme={theme} darkMode={darkMode} initialize={initialize} locales={locales} />
}
