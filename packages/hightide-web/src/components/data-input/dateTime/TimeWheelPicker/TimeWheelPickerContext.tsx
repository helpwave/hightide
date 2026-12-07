import { createContext, useContext } from 'react'
import type { TimeWheelPickerController } from './TimeWheelPickerController'

export const TimeWheelPickerContext = createContext<TimeWheelPickerController | null>(null)

export function useTimeWheelPickerContext(): TimeWheelPickerController {
  const context = useContext(TimeWheelPickerContext)
  if (!context) throw new Error('useTimeWheelPickerContext must be used inside a TimeWheelPicker.StateManager')
  return context
}
