import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorText } from '../../filter-operator'
import { useTextFilterContext } from './TextFilterContext'

export function TextFilterOperator() {
  const { state, events, config, constraints } = useTextFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.text.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.text) as FilterOperatorText[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorText) => {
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
