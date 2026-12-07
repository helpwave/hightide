import type { NumberStepperInputController } from './NumberStepperInputController'

export type NumberStepperInputState = NumberStepperInputController['state']
export type NumberStepperInputConstraints = NumberStepperInputController['constraints']

export type NumberStepperInputEvent =
  | { type: 'changeValue', value: number }

export const numberStepperInputStateTransition = (
  state: NumberStepperInputState,
  constraints: NumberStepperInputConstraints,
  event: NumberStepperInputEvent
): NumberStepperInputState => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { ...state, value: event.value }
  default:
    return state
  }
}
