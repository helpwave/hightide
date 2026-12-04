import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { TextareaContext } from './TextareaContext'
import type { TextareaController } from './TextareaController'
import { textareaStateTransition, type TextareaEvent, type TextareaState } from './TextareaState'

export type TextareaStateManagerProps = DOMInputStateManagerProps<TextareaState, TextareaEvent> & {
  onFocus?: () => void,
  onBlur?: () => void,
}

export function TextareaStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onFocus,
  onBlur,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: TextareaStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onFocusStable = useStableEvent(onFocus)
  const onBlurStable = useStableEvent(onBlur)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue,
    onValueChange,
  })

  const state = useMemo<TextareaController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<TextareaController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<TextareaController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const events = useMemo(() => ({
    changeValue: (next) => {
      const nextState = textareaStateTransition(
        stateRef.current,
        constraintsRef.current,
        { type: 'changeValue', value: next }
      )
      setValue(nextState.value)
      onEventStable({ type: 'changeValue', value: next })
    },
    interactionEnd: onInteractionEndStable,
    focus: onFocusStable,
    blur: onBlurStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onBlurStable, onFocusStable, onInteractionEndStable])

  const contextValue = useMemo<TextareaController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <TextareaContext.Provider value={contextValue}>
      {children}
    </TextareaContext.Provider>
  )
}
