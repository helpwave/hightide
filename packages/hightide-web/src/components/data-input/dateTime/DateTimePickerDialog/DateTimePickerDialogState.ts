import type { ReactNode } from 'react'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import type { DateTimePickerDialogController, DateTimePickerDialogStep } from './DateTimePickerDialogController'

export type { DateTimePickerDialogStep }
export type DateTimePickerDialogState = DateTimePickerDialogController['state']
export type DateTimePickerDialogConstraints = DateTimePickerDialogController['constraints']

export type DateTimePickerDialogEvent =
  | { type: 'changeValue', value: Date | null }
  | { type: 'pick', value: Date }
  | { type: 'setStep', step: DateTimePickerDialogStep }

export function dateTimePickerDialogStateTransition(
  state: DateTimePickerDialogState,
  constraints: DateTimePickerDialogConstraints,
  event: DateTimePickerDialogEvent
): DateTimePickerDialogState {
  const isEditable = constraints.interactionMode === 'editable'
  const isDisabled = constraints.interactionMode === 'disabled'
  switch (event.type) {
  case 'changeValue':
    if (!isEditable) return state
    return { ...state, value: event.value }
  case 'pick':
    if (!isEditable) return state
    return { ...state, pickerValue: event.value }
  case 'setStep':
    if (isDisabled) return state
    return { ...state, step: event.step }
  }
}

export type DateTimePickerDialogOptions = {
  mode: DateTimeFormat,
  allowRemove: boolean,
  label?: ReactNode,
  labelId?: string,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
}
