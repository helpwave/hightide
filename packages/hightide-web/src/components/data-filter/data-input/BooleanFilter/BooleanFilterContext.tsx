import { createContext, useContext } from 'react'
import type { FilterOperatorBoolean } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type BooleanFilterController = FilterController<FilterOperatorBoolean>
export type BooleanFilterContextValue = BooleanFilterController
export type BooleanFilterConfig = BooleanFilterController['config']

export const BooleanFilterContext = createContext<BooleanFilterController | null>(null)

export function useBooleanFilterContext(): BooleanFilterController {
  const context = useContext(BooleanFilterContext)
  if (!context) throw new Error('useBooleanFilterContext must be used inside a BooleanFilter.StateManager')
  return context
}
