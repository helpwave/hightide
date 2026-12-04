import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DayPrecision } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker/TimeWheelPickerController'

export interface DateWheelPickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  setDay: (day: number) => void,
  setMonth: (month: number) => void,
  setYear: (year: number) => void,
  loopDay: (direction: 1 | -1) => void,
  loopMonth: (direction: 1 | -1) => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<Date>['constraints'] & {
    minTimestamp: number,
    maxTimestamp: number,
    loopingBehaviour: WheelLoopingBehaviour,
    dayPrecision: DayPrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    isLooping: boolean,
    monthNames: string[],
    months: number[],
    years: number[],
    days: number[],
  },
}
