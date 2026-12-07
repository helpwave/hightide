import { MathUtil } from '@helpwave/hightide-utils/utils'
import type { NumberInputController } from './NumberInputController'

export type NumberInputState = NumberInputController['state']
export type NumberInputConstraints = NumberInputController['constraints']

export type NumberInputEvent =
  | { type: 'changeValue', value: number }

export const numberInputStateTransition = (
  state: NumberInputState,
  constraints: NumberInputConstraints,
  event: NumberInputEvent
): NumberInputState => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return {
      ...state,
      value: MathUtil.clamp(event.value, constraints.minimum, constraints.maximum),
    }
  default:
    return state
  }
}
