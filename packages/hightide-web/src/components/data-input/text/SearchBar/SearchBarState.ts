import type { SearchBarController } from './SearchBarController'

export type SearchBarState = SearchBarController['state']
export type SearchBarConstraints = SearchBarController['constraints']

export type SearchBarEvent =
  | { type: 'changeValue', value: string }

export function searchBarStateTransition(
  state: SearchBarState,
  constraints: SearchBarConstraints,
  event: SearchBarEvent
): SearchBarState {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { ...state, value: event.value }
  default:
    return state
  }
}
