import { createContext, useContext } from 'react'
import type { NumberStepperInputController } from './NumberStepperInputController'

export const NumberStepperInputContext = createContext<NumberStepperInputController | null>(null)

export function useNumberStepperInputContext(): NumberStepperInputController {
  const context = useContext(NumberStepperInputContext)
  if (!context) throw new Error('useNumberStepperInputContext must be used inside a NumberStepperInput.StateManager')
  return context
}
