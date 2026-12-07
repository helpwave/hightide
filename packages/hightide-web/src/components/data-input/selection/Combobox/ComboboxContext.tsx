import { createContext, useContext } from 'react'
import type { SelectionOptionData } from '../option'
import type { ComboboxController } from './ComboboxController'

export type ComboboxOptionData<T = string> = SelectionOptionData<T>

export const ComboboxContext = createContext<ComboboxController<unknown> | null>(null)

export function useComboboxController<T = string>(): ComboboxController<T> {
  const context = useContext(ComboboxContext)
  if (context == null) {
    throw new Error('useComboboxController must be used inside a Combobox.StateManager')
  }
  return context as ComboboxController<T>
}
