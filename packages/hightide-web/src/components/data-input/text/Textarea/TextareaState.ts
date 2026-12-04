import type { TextareaController } from './TextareaController'

export type TextareaState = TextareaController['state']
export type TextareaConstraints = TextareaController['constraints']

export type TextareaEvent =
  | { type: 'changeValue', value: string }

export const textareaStateTransition = (
  state: TextareaState,
  constraints: TextareaConstraints,
  event: TextareaEvent
): TextareaState => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { ...state, value: event.value }
  default:
    return state
  }
}
