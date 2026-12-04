import type { ReactNode } from 'react'

export type InputInteractionMode = 'editable' | 'readonly' | 'disabled'

export interface InputState<T> {
  value: T,
}

export interface InputConstraints {
  interactionMode: InputInteractionMode,
}

export interface InputConfig {
  isRequired: boolean,
  isInvalid: boolean,
}

export interface InputStateManagerProps<S extends InputState<unknown>, E>
  extends Partial<InputConstraints>, Partial<InputConfig> {
  state?: S,
  onEvent?: (event: E) => void,
  value?: S['value'],
  initialValue?: S['value'],
  onValueChange?: (value: S['value']) => void,
  onInteractionEnd?: () => void,
  children?: ReactNode,
}

export interface InputController<T, Events extends object = object> {
  state: InputState<T>,
  constraints: InputConstraints,
  events: Events,
  config: InputConfig,
}
