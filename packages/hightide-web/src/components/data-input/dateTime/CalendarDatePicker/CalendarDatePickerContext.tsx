import { createContext, useContext } from 'react'
import type { CalendarDatePickerController } from './CalendarDatePickerController'

export const CalendarDatePickerContext = createContext<CalendarDatePickerController | null>(null)

export function useCalendarDatePickerContext(): CalendarDatePickerController {
  const context = useContext(CalendarDatePickerContext)
  if (!context) throw new Error('useCalendarDatePickerContext must be used inside a CalendarDatePicker.StateManager')
  return context
}
