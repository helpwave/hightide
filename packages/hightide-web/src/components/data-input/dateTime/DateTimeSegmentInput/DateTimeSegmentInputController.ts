import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DateTimeFormat, DayPrecision, TimePrecision } from '@helpwave/hightide-utils/utils'
import type { DateTimeSegment, DateTimeSegmentType, SegmentEditState } from '../dateTimeSegments'

export interface DateTimeSegmentInputController extends InputController<Date | null, {
  changeValue: (value: Date | null) => void,
  setSegment: (edit: SegmentEditState, value: Date | null, isManualEdit: boolean) => void,
  changeSelectedSegment: (selectedSegment: DateTimeSegmentType | null) => void,
  sync: (value: Date | null, edit: SegmentEditState) => void,
  changeSegmentValue: (type: DateTimeSegmentType, value: string) => void,
  segmentKeyDown: (type: DateTimeSegmentType, key: string, shiftKey: boolean) => boolean,
  focusSegment: (type: DateTimeSegmentType) => void,
  blurSegment: (relatedTarget: EventTarget | null) => void,
  interactionEnd: () => void,
}> {
  state: InputController<Date | null>['state'] & {
    editValue: SegmentEditState,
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
    segmentLayout: DateTimeSegment[],
    segmentRefs: RefObject<Record<DateTimeSegmentType, HTMLElement | null>>,
  },
}
