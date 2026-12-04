import { createContext, useContext } from 'react'
import type { FilterOperatorTagsSingle } from '../../filter-operator'
import type { FilterTagOption } from '../filter-tag'
import type { FilterController } from '../filter-value'

export type { FilterTagOption }

export interface SingleTagFilterController extends FilterController<FilterOperatorTagsSingle> {
  config: FilterController<FilterOperatorTagsSingle>['config'] & {
    tags: ReadonlyArray<FilterTagOption>,
  },
}

export type SingleTagFilterContextValue = SingleTagFilterController
export type SingleTagFilterConfig = SingleTagFilterController['config']

export const SingleTagFilterContext = createContext<SingleTagFilterController | null>(null)

export function useSingleTagFilterContext(): SingleTagFilterController {
  const context = useContext(SingleTagFilterContext)
  if (!context) throw new Error('useSingleTagFilterContext must be used inside a SingleTagFilter.StateManager')
  return context
}
