import type { CheckboxController } from './CheckboxController'

export type CheckboxState = CheckboxController['state']
export type CheckboxConstraints = CheckboxController['constraints']

export type CheckboxEvent =
  | { type: 'toggle' }
  | { type: 'changeValue', value: boolean }

export const checkboxStateTransition = (
  state: CheckboxState,
  constraints: CheckboxConstraints,
  event: CheckboxEvent
): CheckboxState => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'toggle':
    return { value: !state.value }
  case 'changeValue':
    return { value: event.value }
  default:
    return state
  }
}
