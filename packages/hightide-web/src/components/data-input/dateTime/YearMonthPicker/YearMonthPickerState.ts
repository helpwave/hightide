import { DateUtils } from '@helpwave/hightide-utils/utils'
import type { YearMonthPickerController } from './YearMonthPickerController'

export type YearMonthPickerState = YearMonthPickerController['state']
export type YearMonthPickerConstraints = YearMonthPickerController['constraints']

export type YearMonthPickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setMonth', month: number }
  | { type: 'setYear', year: number }

export function yearMonthPickerStateTransition(
  state: YearMonthPickerState,
  constraints: YearMonthPickerConstraints,
  event: YearMonthPickerEvent
): YearMonthPickerState {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'setMonth':
    return { value: DateUtils.withYearMonth(state.value, state.value.getFullYear(), event.month) }
  case 'setYear': {
    const months = DateUtils.monthsForYear(event.year, constraints.minTimestamp, constraints.maxTimestamp)
    const month = months.includes(state.value.getMonth())
      ? state.value.getMonth()
      : months[0] ?? 0
    return { value: DateUtils.withYearMonth(state.value, event.year, month) }
  }
  }
}
