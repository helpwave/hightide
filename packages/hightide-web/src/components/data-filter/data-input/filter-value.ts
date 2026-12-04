import type { InputController, InputInteractionMode } from '@helpwave/hightide-utils/interfaces'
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

export type FilterConstraints = {
  interactionMode: InputInteractionMode,
}

export type FilterEvent<O extends FilterOperator = FilterOperator> = {
  type: 'changeValue',
  value: FilterInputValue<O>,
}

export interface FilterController<O extends FilterOperator = FilterOperator> extends InputController<FilterInputValue<O>, {
  changeValue: (value: FilterInputValue<O>) => void,
  interactionEnd: () => void,
}> {
  config: InputController<FilterInputValue<O>>['config'] & {
    inputId: string,
    operatorOverrides?: O[],
  },
}

export interface FilterStateManagerProps<Operator extends FilterOperator>
  extends DOMInputStateManagerProps<FilterState<Operator>, FilterEvent<Operator>> {
  operatorOverrides?: Operator[],
}

export const filterStateTransition = <O extends FilterOperator>(
  state: FilterState<O>,
  constraints: FilterConstraints,
  event: FilterEvent<O>
): FilterState<O> => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  }
}
