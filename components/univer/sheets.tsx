'use client'

import { mergeLocales, UniverInstanceType } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import DataValidationEnUS from '@univerjs/data-validation/locale/en-US'
import { UniverFormulaEnginePlugin } from '@univerjs/engine-formula'
import EngineFormulaEnUS from '@univerjs/engine-formula/locale/en-US'
import { UniverSheetsPlugin } from '@univerjs/sheets'
import {
  UniverSheetsConditionalFormattingMobileUIPlugin,
  UniverSheetsConditionalFormattingUIPlugin,
} from '@univerjs/sheets-conditional-formatting-ui'
import SheetsConditionalFormattingUIEnUS from '@univerjs/sheets-conditional-formatting-ui/locale/en-US'
import SheetsConditionalFormattingEnUS from '@univerjs/sheets-conditional-formatting/locale/en-US'
import { UniverSheetsDataValidationPlugin } from '@univerjs/sheets-data-validation'
import {
  UniverSheetsDataValidationMobileUIPlugin,
  UniverSheetsDataValidationUIPlugin,
} from '@univerjs/sheets-data-validation-ui'
import SheetsDataValidationUIEnUS from '@univerjs/sheets-data-validation-ui/locale/en-US'
import SheetsDataValidationEnUS from '@univerjs/sheets-data-validation/locale/en-US'
import { UniverSheetsFilterMobileUIPlugin, UniverSheetsFilterUIPlugin } from '@univerjs/sheets-filter-ui'
import SheetsFilterUIEnUS from '@univerjs/sheets-filter-ui/locale/en-US'
import SheetsFilterEnUS from '@univerjs/sheets-filter/locale/en-US'
import { UniverSheetsFormulaMobileUIPlugin, UniverSheetsFormulaUIPlugin } from '@univerjs/sheets-formula-ui'
import SheetsFormulaUIEnUS from '@univerjs/sheets-formula-ui/locale/en-US'
import SheetsFormulaEnUS from '@univerjs/sheets-formula/locale/en-US'
import { UniverSheetsNumfmtMobileUIPlugin, UniverSheetsNumfmtUIPlugin } from '@univerjs/sheets-numfmt-ui'
import SheetsNumfmtUIEnUS from '@univerjs/sheets-numfmt-ui/locale/en-US'
import SheetsNumfmtEnUS from '@univerjs/sheets-numfmt/locale/en-US'
import { UniverSheetsSortMobileUIPlugin, UniverSheetsSortUIPlugin } from '@univerjs/sheets-sort-ui'
import SheetsSortUIEnUS from '@univerjs/sheets-sort-ui/locale/en-US'
import { UniverSheetsTableMobileUIPlugin, UniverSheetsTableUIPlugin } from '@univerjs/sheets-table-ui'
import SheetsTableUIEnUS from '@univerjs/sheets-table-ui/locale/en-US'
import SheetsTableEnUS from '@univerjs/sheets-table/locale/en-US'
import { UniverSheetsMobileUIPlugin, UniverSheetsUIPlugin } from '@univerjs/sheets-ui'
import SheetsUIEnUS from '@univerjs/sheets-ui/locale/en-US'
import SheetsEnUS from '@univerjs/sheets/locale/en-US'
import { useCallback } from 'react'
import type { IUniverCanvasProps } from './canvas'
import { UniverCanvas } from './canvas'
import { createWorkbook } from './sheets-data'
import '@univerjs/sheets-ui/lib/index.css'
import '@univerjs/sheets-formula-ui/lib/index.css'
import '@univerjs/sheets-numfmt-ui/lib/index.css'
import '@univerjs/sheets-conditional-formatting-ui/lib/index.css'
import '@univerjs/sheets-data-validation-ui/lib/index.css'
import '@univerjs/sheets-filter-ui/lib/index.css'
import '@univerjs/sheets-sort-ui/lib/index.css'
import '@univerjs/sheets-table-ui/lib/index.css'
import '@univerjs/sheets/facade'
import '@univerjs/sheets-filter/facade'
import '@univerjs/sheets-table/facade'

const locales = mergeLocales(
  EngineFormulaEnUS,
  DataValidationEnUS,
  SheetsEnUS,
  SheetsUIEnUS,
  SheetsFormulaEnUS,
  SheetsFormulaUIEnUS,
  SheetsNumfmtEnUS,
  SheetsNumfmtUIEnUS,
  SheetsConditionalFormattingEnUS,
  SheetsConditionalFormattingUIEnUS,
  SheetsDataValidationEnUS,
  SheetsDataValidationUIEnUS,
  SheetsFilterEnUS,
  SheetsFilterUIEnUS,
  SheetsSortUIEnUS,
  SheetsTableEnUS,
  SheetsTableUIEnUS,
)

export default function SheetsDemo() {
  const initialize = useCallback<IUniverCanvasProps['initialize']>((univer, { mobile }) => {
    univer.registerPlugin(UniverFormulaEnginePlugin)
    univer.registerPlugin(UniverSheetsPlugin)
    univer.registerPlugin(mobile ? UniverSheetsMobileUIPlugin : UniverSheetsUIPlugin)
    univer.registerPlugin(mobile ? UniverSheetsFormulaMobileUIPlugin : UniverSheetsFormulaUIPlugin)
    univer.registerPlugin(mobile ? UniverSheetsNumfmtMobileUIPlugin : UniverSheetsNumfmtUIPlugin)
    univer.registerPlugin(UniverSheetsDataValidationPlugin)
    univer.registerPlugin(mobile ? UniverSheetsDataValidationMobileUIPlugin : UniverSheetsDataValidationUIPlugin)
    univer.registerPlugin(
      mobile ? UniverSheetsConditionalFormattingMobileUIPlugin : UniverSheetsConditionalFormattingUIPlugin,
    )
    univer.registerPlugin(mobile ? UniverSheetsFilterMobileUIPlugin : UniverSheetsFilterUIPlugin)
    univer.registerPlugin(mobile ? UniverSheetsSortMobileUIPlugin : UniverSheetsSortUIPlugin)
    univer.registerPlugin(mobile ? UniverSheetsTableMobileUIPlugin : UniverSheetsTableUIPlugin)
    univer.createUnit(UniverInstanceType.UNIVER_SHEET, createWorkbook(mobile))

    const univerAPI = FUniver.newAPI(univer)
    return {
      api: univerAPI,
      onRendered: async () => {
        const workbook = univerAPI.getActiveWorkbook()!
        workbook.getSheetBySheetId('plan')!.getRange('A6:H12').createFilter()
        const log = workbook.getSheetBySheetId('bookings')!
        await log.addTable('RegistrationLog', log.getRange('A4:G40').getRange(), 'registration-log', {
          tableStyleId: 'table-default-4',
        })
      },
    }
  }, [])

  return <UniverCanvas initialize={initialize} locales={locales} />
}
