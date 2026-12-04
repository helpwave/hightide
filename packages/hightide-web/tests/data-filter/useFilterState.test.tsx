import { filterStateTransition, type FilterInputValue, type FilterState } from '../../src/components/data-filter/data-input/filter-value'
import type { FilterOperatorNumber } from '../../src/components/data-filter/filter-operator'

describe('filterStateTransition', () => {
  const state: FilterState<FilterOperatorNumber> = {
    value: {
      operator: 'between',
      parameter: {},
    },
  }

  it('accepts an operator and parameter update while editable', () => {
    const next: FilterInputValue<FilterOperatorNumber> = {
      operator: 'equals',
      parameter: { numberValue: 4 },
    }
    expect(filterStateTransition(state, { interactionMode: 'editable' }, {
      type: 'changeValue',
      value: next,
    })).toEqual({ value: next })
  })

  it('keeps the current value when the filter is not editable', () => {
    const next: FilterInputValue<FilterOperatorNumber> = {
      operator: 'equals',
      parameter: { numberValue: 4 },
    }
    expect(filterStateTransition(state, { interactionMode: 'readonly' }, {
      type: 'changeValue',
      value: next,
    })).toBe(state)
  })
})