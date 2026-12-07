import { createContext, useContext } from 'react'
import type { FilterOperatorDatetime } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type DateTimeFilterController = FilterController<FilterOperatorDatetime>
export type DateTimeFilterContextValue = DateTimeFilterController
export type DateTimeFilterConfig = DateTimeFilterController['config']

export const DateTimeFilterContext = createContext<DateTimeFilterController | null>(null)

export function useDateTimeFilterContext(): DateTimeFilterController {
  const context = useContext(DateTimeFilterContext)
  if (!context) throw new Error('useDateTimeFilterContext must be used inside a DateTimeFilter.StateManager')
  return context
}
