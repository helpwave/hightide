import { FilterOperatorSelect } from '../FilterOperatorSelect'
import { FilterOperatorUtils } from '../../filter-operator'
import type { FilterOperatorTags } from '../../filter-operator'
import { useMultiTagsFilterContext } from './MultiTagsFilterContext'

export function MultiTagsFilterOperator() {
  const { state, events, config, constraints } = useMultiTagsFilterContext()
  const overrides = config.operatorOverrides
  const operators = (overrides && overrides.length > 0
    ? FilterOperatorUtils.operatorsByCategory.multiTags.filter(op => overrides.includes(op))
    : FilterOperatorUtils.operatorsByCategory.multiTags) as FilterOperatorTags[]
  return (
    <FilterOperatorSelect
      value={state.value.operator}
      onValueChange={(operator: FilterOperatorTags) => {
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
