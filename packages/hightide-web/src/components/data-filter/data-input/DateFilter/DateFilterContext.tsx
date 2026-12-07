import { createContext, useContext } from 'react'
import type { FilterOperatorDate } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type DateFilterController = FilterController<FilterOperatorDate>
export type DateFilterContextValue = DateFilterController
export type DateFilterConfig = DateFilterController['config']

export const DateFilterContext = createContext<DateFilterController | null>(null)

export function useDateFilterContext(): DateFilterController {
  const context = useContext(DateFilterContext)
  if (!context) throw new Error('useDateFilterContext must be used inside a DateFilter.StateManager')
  return context
}
