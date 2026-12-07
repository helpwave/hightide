import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorDatetime } from '../../filter-operator'
import { useDateTimeFilterContext } from './DateTimeFilterContext'

export function DateTimeFilterOperator() {
  const { state, events, config, constraints } = useDateTimeFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.dateTime.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.dateTime) as FilterOperatorDatetime[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorDatetime) => {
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
