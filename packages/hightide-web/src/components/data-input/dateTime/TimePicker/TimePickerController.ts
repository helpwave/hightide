import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { TimePrecision } from '@helpwave/hightide-utils/utils'

export interface TimePickerEvents {
  changeValue: (value: Date) => void,
  setHours: (hour: number) => void,
  setMinutes: (minute: number) => void,
  setSeconds: (second: number) => void,
  setMilliseconds: (millisecond: number) => void,
  setPeriod: (period: 'am' | 'pm') => void,
  interactionEnd: () => void,
}

export interface TimePickerController extends InputController<Date, TimePickerEvents> {
  constraints: InputController<Date>['constraints'] & {
    is24HourFormat: boolean,
    timePrecision: TimePrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    hours: number[],
    minutes: number[],
    seconds: number[],
    milliseconds: number[],
  },
}
