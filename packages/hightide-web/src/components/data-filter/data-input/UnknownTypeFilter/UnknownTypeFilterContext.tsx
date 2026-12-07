import { createContext, useContext } from 'react'
import type { FilterOperatorUnknownType } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type UnknownTypeFilterController = FilterController<FilterOperatorUnknownType>
export type UnknownTypeFilterContextValue = UnknownTypeFilterController
export type UnknownTypeFilterConfig = UnknownTypeFilterController['config']

export const UnknownTypeFilterContext = createContext<UnknownTypeFilterController | null>(null)

export function useUnknownTypeFilterContext(): UnknownTypeFilterController {
  const context = useContext(UnknownTypeFilterContext)
  if (!context) throw new Error('useUnknownTypeFilterContext must be used inside a UnknownTypeFilter.StateManager')
  return context
}
