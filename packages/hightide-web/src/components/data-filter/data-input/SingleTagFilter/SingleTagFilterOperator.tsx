import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorTagsSingle } from '../../filter-operator'
import { useSingleTagFilterContext } from './SingleTagFilterContext'

export function SingleTagFilterOperator() {
  const { state, events, config, constraints } = useSingleTagFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.singleTag.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.singleTag) as FilterOperatorTagsSingle[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorTagsSingle) => {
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
