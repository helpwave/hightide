import { DateUtils } from '@helpwave/hightide-utils/utils'
import type { DateWheelPickerController } from './DateWheelPickerController'

export type DateWheelPickerState = DateWheelPickerController['state']
export type DateWheelPickerConstraints = DateWheelPickerController['constraints']

export type DateWheelPickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setDay', day: number }
  | { type: 'setMonth', month: number }
  | { type: 'setYear', year: number }
  | { type: 'loopDay', direction: 1 | -1 }
  | { type: 'loopMonth', direction: 1 | -1 }

export function dateWheelPickerStateTransition(
  state: DateWheelPickerState,
  constraints: DateWheelPickerConstraints,
  event: DateWheelPickerEvent
): DateWheelPickerState {
  if (constraints.interactionMode !== 'editable') return state

  const current = state.value
  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'setDay':
    return { value: DateUtils.withDateParts(current, current.getFullYear(), current.getMonth(), event.day) }
  case 'setMonth':
    return { value: DateUtils.withDateParts(current, current.getFullYear(), event.month, current.getDate()) }
  case 'setYear': {
    const months = DateUtils.monthsForYear(event.year, constraints.minTimestamp, constraints.maxTimestamp)
    const month = months.includes(current.getMonth())
      ? current.getMonth()
      : months[0] ?? 0
    return { value: DateUtils.withDateParts(current, event.year, month, current.getDate()) }
  }
  case 'loopDay': {
    if (constraints.loopingBehaviour === 'ignore') {
      return state
    }
    const next = new Date(current)
    if (event.direction === 1) {
      next.setDate(1)
      next.setMonth(next.getMonth() + 1)
    } else {
      next.setDate(0)
    }
    return { value: next }
  }
  case 'loopMonth': {
    if (constraints.loopingBehaviour === 'ignore') {
      return state
    }
    return { value: DateUtils.withDateParts(current, current.getFullYear() + event.direction, current.getMonth(), current.getDate()) }
  }
  }
}

export function daysForMonth(value: Date, minTimestamp: number, maxTimestamp: number) {
  const count = DateUtils.daysInMonth(value.getFullYear(), value.getMonth())
  return Array.from({ length: count }, (_, index) => index + 1).filter((day) => {
    const timestamp = new Date(value.getFullYear(), value.getMonth(), day).getTime()
    return timestamp >= minTimestamp && timestamp <= maxTimestamp
  })
}
