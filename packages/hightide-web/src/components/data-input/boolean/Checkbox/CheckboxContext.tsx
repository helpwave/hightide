import { createContext, useContext } from 'react'
import type { DOMInputContextValue } from '../../domInput'
import type { CheckboxEvent, CheckboxState } from './CheckboxState'

export type CheckboxSize = 'sm' | 'md' | 'lg' | null

export type CheckboxContextValue = DOMInputContextValue<CheckboxState, CheckboxEvent> & {
  size: CheckboxSize,
  isIndeterminate: boolean,
}

export const CheckboxContext = createContext<CheckboxContextValue | null>(null)

export function useCheckboxContext(): CheckboxContextValue {
  const context = useContext(CheckboxContext)
  if (!context) throw new Error('useCheckboxContext must be used inside a Checkbox.StateManager')
  return context
}
