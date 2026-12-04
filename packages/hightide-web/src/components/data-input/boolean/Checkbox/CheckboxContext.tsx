import { createContext, useContext } from 'react'
import type { CheckboxController } from './CheckboxController'

export type { CheckboxSize } from './CheckboxController'

export const CheckboxContext = createContext<CheckboxController | null>(null)

export function useCheckboxContext(): CheckboxController {
  const context = useContext(CheckboxContext)
  if (!context) throw new Error('useCheckboxContext must be used inside a Checkbox.StateManager')
  return context
}
