import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorBoolean } from '../../filter-operator'
import { useBooleanFilterContext } from './BooleanFilterContext'

export function BooleanFilterOperator() {
  const { state, events, config, constraints } = useBooleanFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.boolean.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.boolean) as FilterOperatorBoolean[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorBoolean) => {
        if (constraints.interactionMode !== 'editable') return
        events.changeValue({
          ...state.value,
          operator,
        })
      }}
      operators={operators}
      interactionMode={constraints.interactionMode}
      isInvalid={config.isInvalid}
      isRequired={config.isRequired}
    />
  )
}
