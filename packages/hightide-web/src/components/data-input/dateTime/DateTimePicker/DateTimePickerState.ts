import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import type { CalendarDisplayMode } from '../CalendarDatePicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import type { DateTimePickerController } from './DateTimePickerController'

export type DateTimePickerState = DateTimePickerController['state']
export type DateTimePickerConstraints = DateTimePickerController['constraints']

export type DateTimePickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setValue', value: Date }

export function dateTimePickerStateTransition(
  state: DateTimePickerState,
  constraints: DateTimePickerConstraints,
  event: DateTimePickerEvent
): DateTimePickerState {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'setValue':
    return { value: event.value }
  }
}

export type DateTimePickerOptions = {
  mode: DateTimeFormat,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  is24HourFormat: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  initialDisplay?: CalendarDisplayMode,
  locale: string,
}
