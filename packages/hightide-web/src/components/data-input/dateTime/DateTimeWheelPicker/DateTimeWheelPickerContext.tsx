import { createContext, useContext } from 'react'
import type { DateTimeWheelPickerController } from './DateTimeWheelPickerController'

export const DateTimeWheelPickerContext = createContext<DateTimeWheelPickerController | null>(null)

export function useDateTimeWheelPickerContext(): DateTimeWheelPickerController {
  const context = useContext(DateTimeWheelPickerContext)
  if (!context) throw new Error('useDateTimeWheelPickerContext must be used inside a DateTimeWheelPicker.StateManager')
  return context
}
