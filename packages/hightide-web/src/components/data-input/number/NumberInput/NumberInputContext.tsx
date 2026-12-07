import { createContext, useContext } from 'react'
import type { NumberInputController } from './NumberInputController'

export const NumberInputContext = createContext<NumberInputController | null>(null)

export function useNumberInputContext(): NumberInputController {
  const context = useContext(NumberInputContext)
  if (!context) throw new Error('useNumberInputContext must be used inside a NumberInput.StateManager')
  return context
}
