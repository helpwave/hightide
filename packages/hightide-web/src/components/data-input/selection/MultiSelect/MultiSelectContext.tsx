import { createContext, useContext } from 'react'
import type { SelectionOptionData } from '../option'
import type { MultiSelectController } from './MultiSelectController'

export type MultiSelectOptionData<T> = SelectionOptionData<T>

export const MultiSelectContext = createContext<MultiSelectController<unknown> | null>(null)

export function useMultiSelectController<T>(): MultiSelectController<T> {
  const context = useContext(MultiSelectContext)
  if (!context) throw new Error('useMultiSelectController must be used inside a MultiSelect.StateManager')
  return context as MultiSelectController<T>
}
