import { createContext, useContext } from 'react'
import type { ColorInputController } from './ColorInputController'

export const ColorInputContext = createContext<ColorInputController | null>(null)

export function useColorInputContext(): ColorInputController {
  const context = useContext(ColorInputContext)
  if (!context) throw new Error('useColorInputContext must be used inside a ColorInput.StateManager')
  return context
}
