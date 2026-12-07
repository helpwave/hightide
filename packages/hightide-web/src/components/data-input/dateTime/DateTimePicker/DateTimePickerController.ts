import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeMode, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import type { CalendarDisplayMode } from '../CalendarDatePicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'

export interface DateTimePickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  setValue: (value: Date) => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<Date>['constraints'] & {
    is24HourFormat: boolean,
    start?: Date,
    end?: Date,
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    mode: DateTimeMode,
    weekStart?: Weekday,
    markToday?: boolean,
    minuteIncrement?: TimePickerMinuteIncrement,
    secondIncrement?: TimePickerSecondIncrement,
    millisecondIncrement?: TimePickerMillisecondIncrement,
    initialDisplay?: CalendarDisplayMode,
    locale: string,
  },
}
