import { forwardRef, useCallback } from 'react'
import { DateFilter } from '../data-input/DateFilter'
import type { FilterInputValue } from '../data-input/filter-value'
import type { FilterOperatorDate } from '../filter-operator'
import { FilterOperatorUtils, operatorNeedsParameter } from '../filter-operator'
import { isDateRangeInverted } from '../filter-functions'
import { FilterPopUpShell } from './FilterBasePopUp'
import type { FilterPopUpProps } from './FilterPopUpProps'

export const DateFilterPopUp = forwardRef<HTMLDivElement, FilterPopUpProps>(function DateFilterPopUp({
  name,
  value,
  onValueChange,
  onRemove,
  operatorOverrides,
  ...props
}, ref) {
  const suggestion = value?.operator ?? 'between'
  const operator = FilterOperatorUtils.typeCheck.date(suggestion) ? suggestion : 'between'
  const parameter = value?.parameter ?? {}
  const typedValue: FilterInputValue<FilterOperatorDate> = { operator, parameter }
  const changeValue = useCallback((next: FilterInputValue<FilterOperatorDate>) => {
    onValueChange({
      dataType: 'date',
      operator: next.operator,
      parameter: next.parameter,
    })
  }, [onValueChange])

  return (
    <DateFilter.StateManager
      value={typedValue}
      onValueChange={changeValue}
      operatorOverrides={operatorOverrides}
    >
      <FilterPopUpShell
        ref={ref}
        {...props}
        name={name}
        onRemove={onRemove}
        noParameterRequired={!operatorNeedsParameter(operator)}
        isInvalid={isDateRangeInverted(parameter)}
        operator={<DateFilter.Operator />}
      >
        <DateFilter.Parameter />
      </FilterPopUpShell>
    </DateFilter.StateManager>
  )
})
