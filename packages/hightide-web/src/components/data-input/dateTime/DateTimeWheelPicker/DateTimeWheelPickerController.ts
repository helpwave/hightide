import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DayPrecision, TimePrecision } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker/TimeWheelPickerController'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'

export interface DateTimeWheelPickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  setValue: (value: Date) => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<Date>['constraints'] & {
    start?: Date,
    end?: Date,
    is24HourFormat?: boolean,
    loopingBehaviour?: WheelLoopingBehaviour,
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    isLooping?: boolean,
    minuteIncrement?: TimePickerMinuteIncrement,
    secondIncrement?: TimePickerSecondIncrement,
    millisecondIncrement?: TimePickerMillisecondIncrement,
  },
}
