import { createContext, useContext } from 'react'
import type { InsideLabelInputController } from './InsideLabelInputController'

export const InsideLabelInputContext = createContext<InsideLabelInputController | null>(null)

export function useInsideLabelInputContext(): InsideLabelInputController {
  const context = useContext(InsideLabelInputContext)
  if (!context) throw new Error('useInsideLabelInputContext must be used inside an InsideLabelInput.StateManager')
  return context
}
