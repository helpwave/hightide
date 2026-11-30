import type { InputState, InputStateEvent, InputStateManagerHookProps } from '../../interfaces/input'
import type { StateStoreBindings } from './useStateStoreBindings'
import { useStateManager } from './useStateManager'

function resolveInputInitialState<TState extends InputState>(
  initialState: TState | (() => TState),
  value: TState['value'] | undefined
): TState {
  const base = typeof initialState === 'function' ? initialState() : initialState
  if(value === undefined) {
    return base
  }
  return { ...base, value }
}

export function useInputStateManager<TState extends InputState, E extends InputStateEvent>({
  state,
  value,
  onValueChange,
  onStateChange,
  onStateEvent,
  transition,
  initialState,
  bindings,
}: InputStateManagerHookProps<TState, E>) {
  const extraBindings = bindings ?? {}
  const valueBindings = {
    ...extraBindings,
    value: { value, onValueChange },
  } as StateStoreBindings<TState, E>

  return useStateManager<TState, E>({
    state,
    initialState: () => resolveInputInitialState(initialState, value),
    transition,
    onStateChange,
    onStateEvent,
    bindings: valueBindings,
  })
}
