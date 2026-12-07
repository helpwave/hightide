import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeMode, DayPrecision, TimePrecision } from '@helpwave/hightide-utils/utils'
import type { SegmentEditState } from '../dateTimeSegments'

export type DateTimeInputIds = {
  popup: string,
  label: string,
}

export interface DateTimeInputController extends InputController<Date | null, {
  changeValue: (value: Date | null) => void,
  changeEdit: (editValue: SegmentEditState) => void,
  open: () => void,
  close: () => void,
  changeMode: (mode: DateTimeMode) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date | null>['state'] & {
    editValue: SegmentEditState,
    dialogValue: Date | null,
    isOpen: boolean,
    mode: DateTimeMode,
  },
  constraints: InputController<Date | null>['constraints'] & {
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
  },
  config: InputController<Date | null>['config'] & {
    inputId: string,
    is24HourFormat: boolean,
    ids: DateTimeInputIds,
    anchorRef: RefObject<HTMLDivElement | null>,
    actionsRef: RefObject<HTMLDivElement | null>,
  },
}
