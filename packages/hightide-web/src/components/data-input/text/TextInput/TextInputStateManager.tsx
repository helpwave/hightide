import { useId, useMemo } from 'react'
import { TextInputContext } from './TextInputContext'
import type { TextInputController } from './TextInputController'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { TextInputEvent, TextInputState } from './TextInputState'
import { textInputStateTransition } from './TextInputState'
import type { DOMInputStateManagerProps } from '../../domInput'

export type TextInputStateManagerProps = DOMInputStateManagerProps<TextInputState, TextInputEvent>

export function TextInputStateManager({
  state: controlledState,
  onEvent,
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
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue,
    onValueChange
  })

  const state = useMemo<TextInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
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

  const events = useMemo<TextInputController['events']>(() => ({
    changeValue: (value) => {
      const nextValue = textInputStateTransition(
        stateRef.current,
        constraintsRef.current,
        { type: 'changeValue', value }
      )
      setValue(nextValue.value)
      onEventStable({ type: 'changeValue', value })
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<TextInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <TextInputContext.Provider value={contextValue}>
      {children}
    </TextInputContext.Provider>
  )
}
