import { DateUtils, type DateTimeMode } from '@helpwave/hightide-utils/utils'
import type { SegmentEditState } from '../dateTimeSegments'
import type { DateTimeInputController } from './DateTimeInputController'

export type DateTimeInputState = DateTimeInputController['state']
export type DateTimeInputConstraints = DateTimeInputController['constraints']

export type DateTimeInputEvent =
  | { type: 'change', value: Date | null, editValue: SegmentEditState }
  | { type: 'changeEdit', editValue: SegmentEditState }
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'changeMode', mode: DateTimeMode }
  | { type: 'syncFromEdit', value: Date | null, editValue: SegmentEditState }

const valueForMode = (value: Date | null, mode: DateTimeMode): Date | null => {
  if (value == null) return null
  if (mode === 'date') return DateUtils.withFixedTime(value)
  if (DateUtils.hasFixedTime(value)) return DateUtils.withTime(value, new Date())
  return value
}

export function dateTimeInputStateTransition(
  state: DateTimeInputState,
  constraints: DateTimeInputConstraints,
  event: DateTimeInputEvent
): DateTimeInputState {
  const isEditable = constraints.interactionMode === 'editable'
  const isDisabled = constraints.interactionMode === 'disabled'
  switch (event.type) {
  case 'change':
    if (!isEditable) return state
    return { ...state, value: event.value, editValue: event.editValue }
  case 'changeEdit':
    if (!isEditable) return state
    return { ...state, editValue: event.editValue }
  case 'open':
    if (isDisabled) return state
    return { ...state, isOpen: true, dialogValue: state.value }
  case 'close':
    if (isDisabled) return state
    return { ...state, isOpen: false, dialogValue: state.value }
  case 'changeMode': {
    if (!isEditable) return state
    const value = valueForMode(state.value, event.mode)
    return {
      ...state,
      mode: event.mode,
      value,
      dialogValue: state.isOpen ? value : state.dialogValue,
    }
  }
  case 'syncFromEdit':
    if (!isEditable) return state
    return { ...state, value: event.value, editValue: event.editValue }
  }
}
