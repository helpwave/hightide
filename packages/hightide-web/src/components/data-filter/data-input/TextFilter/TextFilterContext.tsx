import { createContext, useContext } from 'react'
import type { FilterOperatorText } from '../../filter-operator'
import type { FilterController } from '../filter-value'

export type TextFilterController = FilterController<FilterOperatorText>
export type TextFilterContextValue = TextFilterController
export type TextFilterConfig = TextFilterController['config']

export const TextFilterContext = createContext<TextFilterController | null>(null)

export function useTextFilterContext(): TextFilterController {
  const context = useContext(TextFilterContext)
  if (!context) throw new Error('useTextFilterContext must be used inside a TextFilter.StateManager')
  return context
}
