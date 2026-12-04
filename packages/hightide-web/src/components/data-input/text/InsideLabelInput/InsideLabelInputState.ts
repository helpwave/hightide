import type { InsideLabelInputController } from './InsideLabelInputController'

export type InsideLabelInputState = InsideLabelInputController['state']
export type InsideLabelInputConstraints = InsideLabelInputController['constraints']

export type InsideLabelInputEvent =
  | { type: 'changeValue', value: string }
  | { type: 'focus' }
  | { type: 'blur' }

export function insideLabelInputStateTransition(
  state: InsideLabelInputState,
  constraints: InsideLabelInputConstraints,
  event: InsideLabelInputEvent
): InsideLabelInputState {
  switch (event.type) {
  case 'changeValue':
    if (constraints.interactionMode !== 'editable') return state
    return { ...state, value: event.value }
  case 'focus':
    if (constraints.interactionMode === 'disabled') return state
    return { ...state, isFocused: true }
  case 'blur':
    if (constraints.interactionMode === 'disabled') return state
    return { ...state, isFocused: false }
  }
}
