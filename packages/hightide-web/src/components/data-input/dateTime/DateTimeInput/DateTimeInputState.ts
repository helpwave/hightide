import type { DateTimeFormat, SegmentedDateTimeValue } from '@helpwave/hightide-utils/utils'
import type { DateTimeInputController } from './DateTimeInputController'

export type DateTimeInputState = DateTimeInputController['state']
export type DateTimeInputConstraints = DateTimeInputController['constraints']

export type DateTimeInputEvent =
  | { type: 'change', value: Date | null, editValue: SegmentedDateTimeValue }
  | { type: 'changeEdit', editValue: SegmentedDateTimeValue }
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'changeMode', mode: DateTimeFormat, value: Date | null, editValue: SegmentedDateTimeValue }
  | { type: 'syncFromEdit', value: Date | null, editValue: SegmentedDateTimeValue }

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
  case 'changeMode':
    if (!isEditable) return state
    return {
      ...state,
      mode: event.mode,
      value: event.value,
      editValue: event.editValue,
      dialogValue: state.isOpen ? event.value : state.dialogValue,
    }
  case 'syncFromEdit':
    if (!isEditable) return state
    return { ...state, value: event.value, editValue: event.editValue }
  }
}
