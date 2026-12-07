import { DateUtils } from '@helpwave/hightide-utils/utils'
import type { CalendarDatePickerController, CalendarDisplayMode } from './CalendarDatePickerController'

export type { CalendarDisplayMode }

export type CalendarDatePickerState = CalendarDatePickerController['state']
export type CalendarDatePickerConstraints = CalendarDatePickerController['constraints']

export type CalendarDatePickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setDisplayMode', displayMode: CalendarDisplayMode }
  | { type: 'today' }
  | { type: 'shiftMonth', direction: -1 | 1 }
  | { type: 'pickYearMonth', value: Date }
  | { type: 'setDayState', value: Date, displayedMonth: Date }
  | { type: 'setDisplayedMonth', displayedMonth: Date }

export function calendarDatePickerStateTransition(
  state: CalendarDatePickerState,
  constraints: CalendarDatePickerConstraints,
  event: CalendarDatePickerEvent
): CalendarDatePickerState {
  const isDisabled = constraints.interactionMode === 'disabled'
  const isEditable = constraints.interactionMode === 'editable'

  switch (event.type) {
  case 'changeValue':
    if (!isEditable) return state
    return { ...state, value: event.value }
  case 'setDisplayMode':
    if (isDisabled) return state
    return { ...state, displayMode: event.displayMode }
  case 'today': {
    if (!isEditable) return state
    const next = new Date()
    next.setHours(state.value.getHours(), state.value.getMinutes())
    return { ...state, value: next, displayedMonth: next }
  }
  case 'shiftMonth': {
    if (isDisabled) return state
    const displayedMonth = event.direction === 1
      ? DateUtils.addDuration(state.displayedMonth, { months: 1 })
      : DateUtils.subtractDuration(state.displayedMonth, { months: 1 })
    if (!DateUtils.between(displayedMonth, constraints.start, constraints.end)) return state
    return { ...state, displayedMonth }
  }
  case 'pickYearMonth':
    if (!isEditable) return state
    return {
      ...state,
      value: event.value,
      displayedMonth: new Date(event.value.getFullYear(), event.value.getMonth(), 1),
    }
  case 'setDayState':
    if (!isEditable) return state
    return { ...state, value: event.value, displayedMonth: event.displayedMonth }
  case 'setDisplayedMonth':
    if (isDisabled) return state
    return { ...state, displayedMonth: event.displayedMonth }
  }
}
