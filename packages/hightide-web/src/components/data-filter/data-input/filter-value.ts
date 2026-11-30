import { useInputStateManager, type StateStore } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../data-input/domInput'
import type { FilterOperator } from '../filter-operator'
import type { FilterParameter } from '../filter-functions'

export type FilterInputValue<O extends FilterOperator = FilterOperator> = {
  operator: O,
  parameter: FilterParameter,
}

export type FilterState<O extends FilterOperator = FilterOperator> = {
  value: FilterInputValue<O>,
}

export type FilterEvent<O extends FilterOperator = FilterOperator> = {
  type: 'change',
  value: FilterInputValue<O>,
}

export interface FilterStateManagerProps<Operator extends FilterOperator>
  extends DOMInputStateManagerProps<FilterState<Operator>, FilterEvent<Operator>> {
  operatorOverrides?: Operator[],
}

export const filterStateTransition = <O extends FilterOperator>(
  _state: FilterState<O>,
  event: FilterEvent<O>
): FilterState<O> => {
  switch (event.type) {
  case 'change':
    return { value: event.value }
  }
}

export function useFilterState<O extends FilterOperator>({
  value,
  initialValue,
  onValueChange,
  defaultValue,
  state,
  onStateChange,
  onStateEvent,
}: {
  value?: FilterInputValue<O>,
  initialValue?: FilterInputValue<O>,
  onValueChange?: DOMInputStateManagerProps<FilterState<O>, FilterEvent<O>>['onValueChange'],
  defaultValue: FilterInputValue<O>,
  state?: StateStore<FilterState<O>>,
  onStateChange?: DOMInputStateManagerProps<FilterState<O>, FilterEvent<O>>['onStateChange'],
  onStateEvent?: (event: FilterEvent<O>) => void,
}) {
  return useInputStateManager<FilterState<O>, FilterEvent<O>>({
    state,
    value,
    onValueChange,
    onStateChange,
    onStateEvent,
    transition: filterStateTransition,
    initialState: { value: initialValue ?? value ?? defaultValue },
  })
}
