'use client'

import type { FPdfPage } from '@univerjs-pro/pdfs/facade'
import { UniverPdfsPlugin } from '@univerjs-pro/pdfs'
import { UniverPdfEditorPlugin } from '@univerjs-pro/pdfs-editor'
import { PdfSetZoomRatioOperation, UniverPdfsMobileUIPlugin, UniverPdfsUIPlugin } from '@univerjs-pro/pdfs-ui'
import PdfsUIEnUS from '@univerjs-pro/pdfs-ui/locale/en-US'
import { mergeLocales } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { useCallback } from 'react'
import type { IEditorProps, IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { palette as c, workshop } from './workshop'
import '@univerjs-pro/pdfs-ui/lib/index.css'
import '@univerjs-pro/pdfs/facade'

const locales = mergeLocales(PdfsUIEnUS)

export default function PdfsDemo({ theme, darkMode }: IEditorProps) {
  const seedPdf = useCallback((univerAPI: ReturnType<typeof FUniver.newAPI>) => {
    const { name, sessions } = workshop
    const pdf = univerAPI.createPdf({ id: 'pdfs-home-demo', name: name + ' · Participant guide' })
    const cover = pdf.getPageByIndex(0)
    if (!cover) return

    const fontFamily = 'Helvetica'
    const tableTheme = univerAPI.getPdfTableThemePresets().find(({ id }) => id === 'univerNeutralSoftGrid')
    const markup = univerAPI.Enum.PdfAnnotationType
    const left = 42
    const width = 511

    function label(page: FPdfPage, text: string, top: number, fontSize = 12, fill = c.emphasis, x = left, w = width) {
      page
        .insertTextBox({ text, top, left: x, width: w, height: fontSize * 1.6, fontFamily, fontSize, fill })
        .setTextStyle({ bold: true })
    }
    function paragraph(page: FPdfPage, text: string, top: number, height = 46) {
      page.insertParagraph({ text, top, left, width, height, fontSize: 11, fontFamily, fill: c.muted })
    }
    function divider(page: FPdfPage, top: number) {
      page.insertDivider({ top, left, width, strokeWidth: 0.8, strokeColor: c.edge })
    }
    function header(page: FPdfPage, index: number, title: string, subtitle: string) {
      label(page, name, 32, 10, c.emphasis, left, 420)
      label(page, `0${index}   /   05`, 32, 10, c.muted, 510, 52)
      divider(page, 58)
      label(page, title, 82, 24, c.ink)
      paragraph(page, subtitle, 126)
    }
    function table(page: FPdfPage, top: number, rows: string[][], rowHeight = 34) {
      const grid = page.insertTable({
        left,
        top,
        width,
        height: rowHeight * rows.length,
        rowCount: rows.length,
        columnCount: rows[0].length,
        cellTexts: rows.flat(),
      })
      if (tableTheme) grid.setTheme({ styleId: tableTheme.id, options: { firstRow: true } })
      rows.forEach((row, i) =>
        row.forEach((_, j) => {
          grid.getCell(i, j).setStyle({
            fill: { color: i === 0 ? c.tint : i % 2 ? c.paper : c.wash },
            fontColor: i === 0 ? c.emphasis : c.ink,
            horizontalAlignment: univerAPI.Enum.HorizontalAlign.CENTER,
            verticalAlign: univerAPI.Enum.PdfTableCellVerticalAlign.MIDDLE,
          })
        }),
      )
    }
    function checklist(page: FPdfPage, top: number, items: string[]) {
      items.forEach((text, index) =>
        page
          .insertList({
            text,
            kind: univerAPI.Enum.PdfListKind.ORDERED,
            preset: univerAPI.Enum.PdfListPresetId.ORDERED_DECIMAL_DOT,
            left,
            top: top + index * 32,
            width,
            height: 28,
            fontSize: 11,
            fontFamily,
            fill: c.ink,
          })
          .setStartNumber(index + 1),
      )
    }

    header(cover, 1, 'Participant guide', 'Choose one lab per time slot. Your booking shows your room and group ID.')
    const milestones = [
      ['09:30', 'Check in at the lobby'],
      ['10:00', 'Morning labs'],
      ['14:00', 'Afternoon labs'],
    ]
    milestones.forEach(([time, description], i) => {
      const x = left + i * 175
      label(cover, time, 176, 18, c.emphasis, x, 155)
      label(cover, description, 208, 10, c.muted, x, 155)
    })
    table(cover, 254, [
      ['Room', 'Morning   /   Lead', 'Afternoon   /   Lead'],
      ...sessions
        .slice(0, 3)
        .map((s, i) => [
          s.room,
          `${s.product}    /    ${s.lead}`,
          `${sessions[i + 3].product}    /    ${sessions[i + 3].lead}`,
        ]),
    ])
    label(cover, 'Getting to your room', 430)
    paragraph(
      cover,
      'Show your ticket at the lobby desk. If you booked as a group, each participant needs to check in separately. Follow the room letter on your ticket.',
      460,
    )
    label(cover, 'Waitlist policy', 534)
    const release = 'Unclaimed seats are released at 10:10 and 14:10.'
    label(cover, release, 565, 11, c.ink)
    cover.insertAnnotation({
      annotationType: markup.HIGHLIGHT,
      left,
      top: 565,
      width: 258,
      height: 15,
      markup: { color: c.line, opacity: 0.17 },
    })
    paragraph(
      cover,
      'Check in with the volunteer outside your room. Each lab has its own queue. Please stay nearby until your name is called.',
      599,
    )
    divider(cover, 694)
    label(cover, 'Need help?', 716)
    paragraph(cover, 'Visit the lobby desk for ticket changes, equipment loans and accessible seating.', 744)

    const labs = pdf.insertPage()
    header(
      labs,
      2,
      'Prepare for your lab',
      'Bring a laptop and charger. Each lab starts with a short demo, followed by hands-on work.',
    )
    label(labs, 'Before the session', 182)
    checklist(labs, 215, [
      'Connect to the guest network and download the exercise files.',
      'Save a working copy with your group ID in the filename.',
      'Open your copy and confirm that you can save a change.',
    ])
    divider(labs, 331)
    label(labs, 'What you will build', 357)
    const outcomes = ['Budget model', 'Team handbook', 'Chart deck', 'Task board', 'Process map', 'Marked proof']
    table(labs, 395, [
      ['Lab', 'Exercise', 'Deliverable'],
      ...sessions.map(({ product, title }, i) => [product, title, outcomes[i]]),
    ])
    label(labs, 'Working offline', 686)
    paragraph(
      labs,
      'If your connection drops, ask the room lead for the offline files. Save your changes locally and submit a copy when the network is back.',
      718,
    )

    const review = pdf.insertPage()
    header(
      review,
      3,
      'Review the room notice',
      'Compare this draft with the schedule. Keep the marked corrections when you prepare the final copy.',
    )
    const changes = [
      {
        kind: markup.STRIKEOUT,
        title: 'Remove',
        color: c.red,
        text: 'Check-in opens at 09:00.',
        width: 124,
        note: 'The venue opens at 09:00 for staff. Participant check-in opens at 09:30.',
      },
      {
        kind: markup.UNDERLINE,
        title: 'Verify',
        color: c.teal,
        text: 'Room A hosts both Sheets and Bases.',
        width: 194,
        note: 'Confirm that the notice lists Sheets in the morning and Bases in the afternoon.',
      },
      {
        kind: markup.HIGHLIGHT,
        title: 'Keep',
        color: c.line,
        text: 'Arrive before your session starts.',
        width: 163,
        note: 'Add the release time for anyone arriving late.',
      },
    ] as const
    changes.forEach(({ kind, title, color, text, width: markWidth, note }, i) => {
      const top = 188 + i * 105
      divider(review, top - 17)
      label(review, title, top, 10, color, left, 80)
      review.insertTextBox({ text, left: 140, top, width: 413, height: 20, fontSize: 11, fontFamily, fill: c.ink })
      review.insertAnnotation({
        annotationType: kind,
        left: 140,
        top,
        width: markWidth,
        height: 14,
        markup: { color, opacity: kind === markup.HIGHLIGHT ? 0.2 : 0.85 },
      })
      review.insertParagraph({
        text: note,
        left: 140,
        top: top + 28,
        width: 413,
        height: 44,
        fontSize: 10,
        fontFamily,
        fill: c.muted,
      })
    })
    divider(review, 489)
    label(review, 'Revised notice', 517)
    paragraph(
      review,
      'Check-in opens at 09:30 in the lobby. Please arrive before your session starts. Room A hosts Sheets at 10:00 and Bases at 14:00. We hold your seat for ten minutes after the start of each lab.',
      552,
      70,
    )
    label(review, 'Before posting', 656)
    checklist(review, 692, [
      'Check the times against the room schedule.',
      'Confirm the final wording with the registration desk.',
    ])

    const exercise = pdf.insertPage()
    header(
      exercise,
      4,
      'Capacity planning exercise',
      'Check a proposal for two extra labs. Use the table below to test the costs and mark any changes before approval.',
    )
    label(exercise, 'Cost assumptions', 174)
    table(exercise, 207, [
      ['Lab', 'Waiting', 'Per seat', 'Staff fee', 'Proposed'],
      ...sessions
        .filter((s) => s.waiting)
        .map((s) => [s.product, String(s.waiting), `$${s.unitCost}`, `$${workshop.fee}`, String(s.extra)]),
    ])
    label(exercise, `Available budget    /    $${workshop.balance}`, 338, 12, c.teal)
    paragraph(
      exercise,
      'Charge the staffing fee once per extra lab. Materials are charged per admitted participant. Assume that everyone accepts the invitation.',
      370,
    )
    label(exercise, 'Compare both plans', 439)
    table(exercise, 472, [
      ['Plan', 'Materials', 'Staff', 'Total', 'Waiting'],
      ...workshop.options
        .slice(1)
        .map((o) => [o.label, `$${o.materials}`, `$${o.staffing}`, `$${o.cost}`, String(o.remaining)]),
    ])
    label(exercise, 'Review questions', 625)
    checklist(exercise, 663, [
      'Highlight the plan that fits the budget.',
      'Calculate the additional funding needed for the full waitlist.',
      'Add a note explaining how you would allocate one more seat.',
    ])
    const notes = pdf.insertPage()
    header(
      notes,
      5,
      'My workshop plan',
      'Edit the table to match your booking. Use the space below to record your next steps.',
    )
    label(notes, 'My sessions', 180)
    table(
      notes,
      217,
      [['Start', 'Lab', 'Room', 'Lead'], ...[sessions[0], sessions[4]].map((s) => [s.time, s.product, s.room, s.lead])],
      39,
    )
    label(notes, 'What worked?', 386)
    paragraph(notes, 'I changed a room capacity and watched the waitlist update automatically.', 421)
    divider(notes, 478)
    label(notes, 'What will I try next?', 510)
    paragraph(notes, 'Use the process map to rehearse a late arrival with my team.', 546)
    divider(notes, 602)
    label(notes, 'Before leaving', 649)
    checklist(notes, 685, [
      'Share a copy of your exercise with the instructor.',
      'Return borrowed equipment to the desk by 16:00.',
      'Leave one suggestion for the next workshop.',
    ])
  }, [])

  const initialize = useCallback<IUniverCanvasProps['initialize']>(
    (univer, { container, mobile }) => {
      univer.registerPlugin(UniverPdfsPlugin)
      univer.registerPlugin(UniverPdfEditorPlugin)
      univer.registerPlugin(mobile ? UniverPdfsMobileUIPlugin : UniverPdfsUIPlugin)
      const univerAPI = FUniver.newAPI(univer)
      seedPdf(univerAPI)
      return {
        api: univerAPI,
        onRendered: () => {
          if (mobile) return
          const zoomRatio = (container.clientWidth - 220 - 40) / 794
          if (zoomRatio < 1) univerAPI.syncExecuteCommand(PdfSetZoomRatioOperation.id, { zoomRatio })
        },
      }
    },
    [seedPdf],
  )

  return <UniverCanvas theme={theme} darkMode={darkMode} pdf initialize={initialize} locales={locales} />
}
