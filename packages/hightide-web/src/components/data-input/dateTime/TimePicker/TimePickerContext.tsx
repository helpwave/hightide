import { createContext, useContext } from 'react'
import type { TimePickerController } from './TimePickerController'

export const TimePickerContext = createContext<TimePickerController | null>(null)

export function useTimePickerContext(): TimePickerController {
  const context = useContext(TimePickerContext)
  if (!context) throw new Error('useTimePickerContext must be used inside a TimePicker.StateManager')
  return context
}
