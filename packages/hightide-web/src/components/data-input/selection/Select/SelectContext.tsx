import { createContext, useContext } from 'react'
import type { SelectionOptionData } from '../option'
import type { SelectController } from './SelectController'

export type SelectOptionData<T> = SelectionOptionData<T>

export const SelectContext = createContext<SelectController<unknown> | null>(null)

export function useSelectController<T>(): SelectController<T> {
  const context = useContext(SelectContext)
  if (!context) throw new Error('useSelectController must be used inside a Select.StateManager')
  return context as SelectController<T>
}
