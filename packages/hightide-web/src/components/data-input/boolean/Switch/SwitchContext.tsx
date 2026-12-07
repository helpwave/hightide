import { createContext, useContext } from 'react'
import type { SwitchController } from './SwitchController'

export const SwitchContext = createContext<SwitchController | null>(null)

export function useSwitchContext(): SwitchController {
  const context = useContext(SwitchContext)
  if (!context) throw new Error('useSwitchContext must be used inside a Switch.StateManager')
  return context
}
