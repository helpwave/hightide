import { createContext, useContext } from 'react'
import type { WheelPickerController } from './WheelPickerController'

export const WheelPickerContext = createContext<WheelPickerController<unknown> | null>(null)

export function useWheelPickerContext<T>(): WheelPickerController<T> {
  const context = useContext(WheelPickerContext)
  if (!context) {
    throw new Error('useWheelPickerContext must be used inside a WheelPicker.StateManager')
  }
  return context as WheelPickerController<T>
}
