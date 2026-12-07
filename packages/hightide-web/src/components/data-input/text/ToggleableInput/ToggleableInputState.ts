import type { ToggleableInputController } from './ToggleableInputController'

export type ToggleableInputState = ToggleableInputController['state']
export type ToggleableInputConstraints = ToggleableInputController['constraints']

export type ToggleableInputEvent =
  | { type: 'changeValue', value: string }
  | { type: 'startEditing' }
  | { type: 'stopEditing' }

export function toggleableInputStateTransition(
  state: ToggleableInputState,
  constraints: ToggleableInputConstraints,
  event: ToggleableInputEvent
): ToggleableInputState {
  switch (event.type) {
  case 'startEditing':
    if (constraints.interactionMode === 'disabled') return state
    return { ...state, isEditing: true }
  case 'changeValue':
    if (constraints.interactionMode !== 'editable') return state
    return { ...state, value: event.value }
  case 'stopEditing':
    if (constraints.interactionMode === 'disabled') return state
    return { ...state, isEditing: false }
  }
}
