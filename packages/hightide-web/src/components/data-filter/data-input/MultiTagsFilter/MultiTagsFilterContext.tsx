import { createContext, useContext } from 'react'
import type { FilterOperatorTags } from '../../filter-operator'
import type { FilterTagOption } from '../filter-tag'
import type { FilterController } from '../filter-value'

export type { FilterTagOption }

export interface MultiTagsFilterController extends FilterController<FilterOperatorTags> {
  config: FilterController<FilterOperatorTags>['config'] & {
    tags: ReadonlyArray<FilterTagOption>,
  },
}

export type MultiTagsFilterContextValue = MultiTagsFilterController
export type MultiTagsFilterConfig = MultiTagsFilterController['config']

export const MultiTagsFilterContext = createContext<MultiTagsFilterController | null>(null)

export function useMultiTagsFilterContext(): MultiTagsFilterController {
  const context = useContext(MultiTagsFilterContext)
  if (!context) throw new Error('useMultiTagsFilterContext must be used inside a MultiTagsFilter.StateManager')
  return context
}
