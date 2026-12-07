import type { SwitchController } from './SwitchController'

export type SwitchState = SwitchController['state']
export type SwitchConstraints = SwitchController['constraints']

export type SwitchEvent =
  | { type: 'toggle' }
  | { type: 'changeValue', value: boolean }

export const switchStateTransition = (
  state: SwitchState,
  constraints: SwitchConstraints,
  event: SwitchEvent
): SwitchState => {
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
