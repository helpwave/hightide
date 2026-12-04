import type { ReactNode } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'

export type DateTimePickerDialogStep = 'date' | 'time'

export interface DateTimePickerDialogController extends InputController<Date | null, {
  changeValue: (value: Date | null) => void,
  pick: (value: Date) => void,
  setStep: (step: DateTimePickerDialogStep) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date | null>['state'] & {
    pickerValue: Date,
    step: DateTimePickerDialogStep,
  },
  constraints: InputController<Date | null>['constraints'] & {
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
  },
  config: InputController<Date | null>['config'] & {
    inputId: string,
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
  },
}
