import { createContext, useContext } from 'react'
import type { CalendarDayPickerController } from './CalendarDayPickerController'

export const CalendarDayPickerContext = createContext<CalendarDayPickerController | null>(null)

export function useCalendarDayPickerContext(): CalendarDayPickerController {
  const context = useContext(CalendarDayPickerContext)
  if (!context) throw new Error('useCalendarDayPickerContext must be used inside a CalendarDayPicker.StateManager')
  return context
}
