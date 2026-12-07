import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { Weekday } from '@helpwave/hightide-utils/utils'

export type CalendarDisplayMode = 'yearMonth' | 'day' | 'time'

export interface CalendarDatePickerEvents {
  changeValue: (value: Date) => void,
  setDisplayMode: (displayMode: CalendarDisplayMode) => void,
  today: () => void,
  shiftMonth: (direction: -1 | 1) => void,
  pickYearMonth: (value: Date) => void,
  setDayState: (value: Date, displayedMonth: Date) => void,
  setDisplayedMonth: (displayedMonth: Date) => void,
  interactionEnd: () => void,
}

export interface CalendarDatePickerController extends InputController<Date, CalendarDatePickerEvents> {
  state: InputController<Date>['state'] & {
    displayedMonth: Date,
    displayMode: CalendarDisplayMode,
  },
  constraints: InputController<Date>['constraints'] & {
    start?: Date,
    end?: Date,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    weekStart?: Weekday,
    markToday: boolean,
    locale: string,
  },
}
