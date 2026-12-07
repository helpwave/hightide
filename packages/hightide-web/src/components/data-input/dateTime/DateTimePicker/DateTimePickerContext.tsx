import { createContext, useContext } from 'react'
import type { DateTimePickerController } from './DateTimePickerController'

export const DateTimePickerContext = createContext<DateTimePickerController | null>(null)

export function useDateTimePickerContext(): DateTimePickerController {
  const context = useContext(DateTimePickerContext)
  if (!context) throw new Error('useDateTimePickerContext must be used inside a DateTimePicker.StateManager')
  return context
}
