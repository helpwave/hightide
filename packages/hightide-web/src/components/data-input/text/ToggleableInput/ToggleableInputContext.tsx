import { createContext, useContext } from 'react'
import type { ToggleableInputController } from './ToggleableInputController'

export const ToggleableInputContext = createContext<ToggleableInputController | null>(null)

export function useToggleableInputContext(): ToggleableInputController {
  const context = useContext(ToggleableInputContext)
  if (!context) throw new Error('useToggleableInputContext must be used inside a ToggleableInput.StateManager')
  return context
}
