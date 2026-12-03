import type { ReactNode } from 'react'
import { useId, useMemo } from 'react'
import { TextInputContext } from './TextInputContext'
import type { TextInputController } from './TextInputController'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { TextInputConstraints, TextInputState } from './TextInputState'
import { textInputStateTransition } from './TextInputState'
import type { InputInteractionMode } from '@helpwave/hightide-utils/interfaces'

export interface InputState<T> {
  value: T,
}

export interface InputConstraints {
  interactionMode: InputInteractionMode,
}

export interface InputStateManagerProps<S extends InputState<unknown>, C extends InputConstraints> {
  state?: S,
  onStateChange?: (updater: (state: S, constraints: C) => S) => void,
  value?: S['value'],
  initialValue?: S['value'],
  onValueChange?: (value: S['value']) => void,
  onInteractionEnd?: () => void,
  interactionMode?: InputInteractionMode,
  isInvalid?: boolean,
  isRequired?: boolean,
  children?: ReactNode,
}

export interface DOMInputStateManagerProps<
  T extends InputState<unknown>,
  C extends InputConstraints
> extends InputStateManagerProps<T, C> {
  id?: string,
}

export type TextInputStateManagerProps = DOMInputStateManagerProps<TextInputState, TextInputConstraints>

export function TextInputStateManager({
  state: controlledState,
  onStateChange,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: TextInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onStateChangeStable = useStableEvent(onStateChange)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue,
    onValueChange
  })

  const state = useMemo<TextInputController['state']>(() => {
    if(controlledState !== undefined) return controlledState
    return {
      value: value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<TextInputController['constraints']>(() => ({
    interactionMode
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)


  const config = useMemo<TextInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const actions = useMemo<TextInputController['actions']>(() => ({
    changeValue: (value) => {
      const nextValue = textInputStateTransition(
        stateRef.current,
        constraintsRef.current,
        { type: 'changeValue', value }
      )
      setValue(nextValue.value)
      onStateChangeStable((state, constraints) => textInputStateTransition(state, constraints, { type: 'changeValue', value }))
    },
  }), [constraintsRef, onStateChangeStable, setValue, stateRef])

  const events = useMemo(() => ({
    interactionEnd: onInteractionEndStable
  }), [onInteractionEndStable])

  const contextValue = useMemo<TextInputController>(() => ({
    state,
    actions,
    config,
    constraints,
    events,
  }), [actions, config, constraints, events, state])

  return (
    <TextInputContext.Provider value={contextValue}>
      {children}
    </TextInputContext.Provider>
  )
}
