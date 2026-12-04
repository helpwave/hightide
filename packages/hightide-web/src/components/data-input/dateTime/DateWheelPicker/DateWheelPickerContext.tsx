import { createContext, useContext } from 'react'
import type { DateWheelPickerController } from './DateWheelPickerController'

export const DateWheelPickerContext = createContext<DateWheelPickerController | null>(null)

export function useDateWheelPickerContext(): DateWheelPickerController {
  const context = useContext(DateWheelPickerContext)
  if (!context) throw new Error('useDateWheelPickerContext must be used inside a DateWheelPicker.StateManager')
  return context
}
