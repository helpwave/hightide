import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { Weekday } from '@helpwave/hightide-utils/utils'

export interface CalendarDayPickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  selectDay: (date: Date) => void,
  moveTo: (date: Date) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date>['state'] & {
    displayedMonth: Date,
  },
  constraints: InputController<Date>['constraints'] & {
    start?: Date,
    end?: Date,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    weekStart: Weekday,
    markToday: boolean,
    locale: string,
  },
}
