import type { TransitionFunction } from '@helpwave/hightide-utils/interfaces'
import type { TextInputController } from './TextInputController'

export type TextInputState = TextInputController['state']
export type TextInputConstraints = TextInputController['constraints']

export type TextInputEvent =
  | { type: 'changeValue', value: string }

export const textInputStateTransition: TransitionFunction<TextInputState, TextInputConstraints, TextInputEvent> = (state, constraints, event) => {
  if (constraints.interactionMode !== 'editable')
    return state

  switch (event.type) {
  case 'changeValue':
    return { ...state, value: event.value }
  default:
    return state
  }
}
