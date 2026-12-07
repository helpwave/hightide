import type { WheelPickerController, WheelPickerLoopEvent } from './WheelPickerController'

export type { WheelPickerLoopEvent }

export type WheelPickerState<T> = WheelPickerController<T>['state']
export type WheelPickerConstraints<T> = WheelPickerController<T>['constraints']

export type WheelPickerEvent<T> =
  | { type: 'changeValue', value: T | null }
  | ({ type: 'loop' } & WheelPickerLoopEvent<T>)

export const wheelPickerStateTransition = <T>(
  state: WheelPickerState<T>,
  constraints: WheelPickerConstraints<T>,
  event: WheelPickerEvent<T>
): WheelPickerState<T> => {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { value: event.value }
  case 'loop':
    if (!constraints.isLooping) return state
    return { value: event.value }
  default:
    return state
  }
}
