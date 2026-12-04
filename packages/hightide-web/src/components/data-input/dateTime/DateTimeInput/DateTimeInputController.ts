import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeFormat, DayPrecision, SegmentedDateTimeValue, TimePrecision } from '@helpwave/hightide-utils/utils'

export type DateTimeInputIds = {
  popup: string,
  label: string,
}

export interface DateTimeInputController extends InputController<Date | null, {
  changeValue: (value: Date | null) => void,
  changeEdit: (editValue: SegmentedDateTimeValue) => void,
  open: () => void,
  close: () => void,
  changeMode: (mode: DateTimeFormat, value: Date | null) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date | null>['state'] & {
    editValue: SegmentedDateTimeValue,
    dialogValue: Date | null,
    isOpen: boolean,
    mode: DateTimeFormat,
  },
  constraints: InputController<Date | null>['constraints'] & {
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
  },
  config: InputController<Date | null>['config'] & {
    inputId: string,
    timeZone: string | undefined,
    is24HourFormat: boolean,
    fixedTime: Date,
    ids: DateTimeInputIds,
    anchorRef: RefObject<HTMLDivElement | null>,
    actionsRef: RefObject<HTMLDivElement | null>,
  },
}
