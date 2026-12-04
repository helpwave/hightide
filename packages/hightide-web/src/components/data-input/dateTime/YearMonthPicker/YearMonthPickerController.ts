import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DayPrecision } from '@helpwave/hightide-utils/utils'

export interface YearMonthPickerController extends InputController<Date, {
  changeValue: (value: Date) => void,
  setMonth: (month: number) => void,
  setYear: (year: number) => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<Date>['constraints'] & {
    minTimestamp: number,
    maxTimestamp: number,
    dayPrecision: DayPrecision,
  },
  config: InputController<Date>['config'] & {
    inputId: string,
    monthNames: string[],
    months: number[],
    years: number[],
  },
}
