import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorUnknownType } from '../../filter-operator'
import { useUnknownTypeFilterContext } from './UnknownTypeFilterContext'

export function UnknownTypeFilterOperator() {
  const { state, events, config, constraints } = useUnknownTypeFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.unknownType.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.unknownType) as FilterOperatorUnknownType[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorUnknownType) => {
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
