import { isSegmentInputFinished, type DateTimeSegmentType, type SegmentEditState } from '../dateTimeSegments'
import type { DateTimeSegmentInputController } from './DateTimeSegmentInputController'

export type DateTimeSegmentInputState = DateTimeSegmentInputController['state']
export type DateTimeSegmentInputConstraints = DateTimeSegmentInputController['constraints']

export type DateTimeSegmentInputEvent =
  | { type: 'changeValue', value: Date | null }
  | { type: 'setSegment', edit: SegmentEditState, value: Date | null, isManualEdit: boolean }
  | { type: 'changeSelectedSegment', selectedSegment: DateTimeSegmentType | null }
  | { type: 'sync', value: Date | null, edit: SegmentEditState }

const nextSegment = (segments: DateTimeSegmentType[], current: DateTimeSegmentType): DateTimeSegmentType | null => {
  const index = segments.indexOf(current)
  if (index < 0) return null
  return segments[index + 1] ?? null
}

export function dateTimeSegmentInputStateTransition(
  state: DateTimeSegmentInputState,
  constraints: DateTimeSegmentInputConstraints,
  event: DateTimeSegmentInputEvent
): DateTimeSegmentInputState {
  const isEditable = constraints.interactionMode === 'editable'
  const isDisabled = constraints.interactionMode === 'disabled'
  switch (event.type) {
  case 'changeValue':
    if (!isEditable) return state
    return { ...state, value: event.value }
  case 'setSegment': {
    if (!isEditable) return state
    const current = event.edit.buffer?.type ?? state.selectedSegment
    const finished = current !== null && isSegmentInputFinished(event.edit, current, constraints.is24HourFormat)
    const following = current !== null && event.isManualEdit && finished
      ? nextSegment(constraints.segments, current)
      : null
    const editValue = finished && event.edit.buffer?.type === current
      ? { ...event.edit, buffer: null }
      : event.edit
    return {
      ...state,
      editValue,
      value: event.value,
      selectedSegment: following ?? state.selectedSegment,
    }
  }
  case 'changeSelectedSegment':
    if (isDisabled) return state
    return { ...state, selectedSegment: event.selectedSegment }
  case 'sync':
    return { ...state, value: event.value, editValue: event.edit }
  }
}
