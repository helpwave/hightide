import { createContext, useContext } from 'react'
import type { YearMonthPickerController } from './YearMonthPickerController'

export const YearMonthPickerContext = createContext<YearMonthPickerController | null>(null)

export function useYearMonthPickerContext(): YearMonthPickerController {
  const context = useContext(YearMonthPickerContext)
  if (!context) throw new Error('useYearMonthPickerContext must be used inside a YearMonthPicker.StateManager')
  return context
}
