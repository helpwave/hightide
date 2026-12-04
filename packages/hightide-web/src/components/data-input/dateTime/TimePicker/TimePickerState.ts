import type { TimePrecision } from '@helpwave/hightide-utils/utils'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from './TimePickerOptions'
import type { TimePickerController } from './TimePickerController'

export type TimePickerState = TimePickerController['state']
export type TimePickerConstraints = TimePickerController['constraints']

export type TimePickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setHours', hour: number }
  | { type: 'setMinutes', minute: number }
  | { type: 'setSeconds', second: number }
  | { type: 'setMilliseconds', millisecond: number }
  | { type: 'setPeriod', period: 'am' | 'pm' }

const withDate = (value: Date, update: (date: Date) => void) => {
  const next = new Date(value)
  update(next)
  return next
}

export const timePickerStateTransition = (
  state: TimePickerState,
  constraints: TimePickerConstraints,
  event: TimePickerEvent
): TimePickerState => {
  if (constraints.interactionMode !== 'editable') return state

  const isPM = state.value.getHours() > 11
  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'setHours':
    return {
      value: withDate(state.value, (date) => {
        date.setHours(event.hour + (!constraints.is24HourFormat && isPM ? 12 : 0))
      }),
    }
  case 'setMinutes':
    return { value: withDate(state.value, (date) => date.setMinutes(event.minute)) }
  case 'setSeconds':
    return { value: withDate(state.value, (date) => date.setSeconds(event.second)) }
  case 'setMilliseconds':
    return { value: withDate(state.value, (date) => date.setMilliseconds(event.millisecond)) }
  case 'setPeriod': {
    const hours = state.value.getHours()
    if (event.period === 'am' && isPM) {
      return { value: withDate(state.value, (date) => date.setHours(hours - 12)) }
    }
    if (event.period === 'pm' && !isPM) {
      return { value: withDate(state.value, (date) => date.setHours(hours + 12)) }
    }
    return state
  }
  }
}

export type TimePickerColumnUnit = 'hour' | 'minute' | 'second' | 'millisecond'

export const defaultTimePickerPrecision: TimePrecision = 'minute'
export const defaultTimePickerMinuteIncrement: TimePickerMinuteIncrement = '5min'
export const defaultTimePickerSecondIncrement: TimePickerSecondIncrement = '5s'
export const defaultTimePickerMillisecondIncrement: TimePickerMillisecondIncrement = '100ms'
