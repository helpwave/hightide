import { createContext, useContext } from 'react'
import type { FilterOperatorNumber } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type NumberFilterController = FilterController<FilterOperatorNumber>
export type NumberFilterContextValue = NumberFilterController
export type NumberFilterConfig = NumberFilterController['config']

export const NumberFilterContext = createContext<NumberFilterController | null>(null)

export function useNumberFilterContext(): NumberFilterController {
  const context = useContext(NumberFilterContext)
  if (!context) throw new Error('useNumberFilterContext must be used inside a NumberFilter.StateManager')
  return context
}
