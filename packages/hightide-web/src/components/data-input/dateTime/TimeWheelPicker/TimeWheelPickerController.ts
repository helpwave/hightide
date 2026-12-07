import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { TimePrecision } from '@helpwave/hightide-utils/utils'

export type WheelLoopingBehaviour = 'ignore' | 'update'

export interface TimeWheelPickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  setHour: (hour: number) => void,
  loopHour: (direction: 1 | -1) => void,
  setMinute: (minute: number) => void,
  loopMinute: (direction: 1 | -1) => void,
  setSecond: (second: number) => void,
  loopSecond: (direction: 1 | -1) => void,
  setMillisecond: (millisecond: number) => void,
  loopMillisecond: (direction: 1 | -1) => void,
  setPeriod: (period: 'am' | 'pm') => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<Date>['constraints'] & {
    is24HourFormat: boolean,
    loopingBehaviour: WheelLoopingBehaviour,
    timePrecision: TimePrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    isLooping: boolean,
    hours: number[],
    minutes: number[],
    seconds: number[],
    milliseconds: number[],
  },
}
