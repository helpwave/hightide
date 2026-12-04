import type { DayPrecision, TimePrecision } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import type { DateTimeWheelPickerController } from './DateTimeWheelPickerController'

export type DateTimeWheelPickerState = DateTimeWheelPickerController['state']
export type DateTimeWheelPickerConstraints = DateTimeWheelPickerController['constraints']

export type DateTimeWheelPickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'setValue', value: Date }

export function dateTimeWheelPickerStateTransition(
  state: DateTimeWheelPickerState,
  constraints: DateTimeWheelPickerConstraints,
  event: DateTimeWheelPickerEvent
): DateTimeWheelPickerState {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'setValue':
    return { value: event.value }
  }
}

export type DateTimeWheelPickerOptions = {
  start?: Date,
  end?: Date,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
}
