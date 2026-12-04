import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeFormat, DayPrecision, SegmentedDateTimeValue, TimePrecision } from '@helpwave/hightide-utils/utils'
import type { DateTimeSegmentType, SegmentEditState } from '../dateTimeSegments'

export interface DateTimeSegmentInputController extends InputController<Date | null, {
  changeValue: (value: Date | null) => void,
  setSegment: (edit: SegmentEditState, value: Date | null, isManualEdit: boolean) => void,
  changeSelectedSegment: (selectedSegment: DateTimeSegmentType | null) => void,
  sync: (value: Date | null, edit: SegmentEditState) => void,
  editValueChange: (editValue: SegmentedDateTimeValue) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date | null>['state'] & {
    edit: SegmentEditState,
    selectedSegment: DateTimeSegmentType | null,
  },
  constraints: InputController<Date | null>['constraints'] & {
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
    is24HourFormat: boolean,
    segments: DateTimeSegmentType[],
  },
  config: InputController<Date | null>['config'] & {
    inputId: string,
    locale: string,
    mode: DateTimeFormat,
    editValue?: SegmentedDateTimeValue,
    segmentRefs: RefObject<Map<DateTimeSegmentType, HTMLSpanElement>>,
  },
}
