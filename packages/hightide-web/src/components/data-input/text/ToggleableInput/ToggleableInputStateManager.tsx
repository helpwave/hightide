import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { ToggleableInputContext } from './ToggleableInputContext'
import type { ToggleableInputController } from './ToggleableInputController'
import {
  toggleableInputStateTransition,
  type ToggleableInputEvent,
  type ToggleableInputState
} from './ToggleableInputState'

export type ToggleableInputStateManagerProps = DOMInputStateManagerProps<ToggleableInputState, ToggleableInputEvent> & {
  isEditing?: boolean,
  initialIsEditing?: boolean,
  onIsEditingChange?: (isEditing: boolean) => void,
}

export function ToggleableInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  isEditing: controlledIsEditing,
  initialIsEditing,
  onIsEditingChange,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: ToggleableInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? '',
    onValueChange,
  })
  const [isEditing, setIsEditing] = useControllableState({
    value: controlledIsEditing,
    initialValue: initialIsEditing ?? false,
    onValueChange: onIsEditingChange,
  })

  const state = useMemo<ToggleableInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      isEditing,
    }
  }, [controlledState, isEditing, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<ToggleableInputController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<ToggleableInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const events = useMemo<ToggleableInputController['events']>(() => {
    const run = (event: ToggleableInputEvent) => {
      const current = stateRef.current
      const nextState = toggleableInputStateTransition(current, constraintsRef.current, event)
      if (nextState.value !== current.value) setValue(nextState.value)
      if (nextState.isEditing !== current.isEditing) setIsEditing(nextState.isEditing)
      stateRef.current = nextState
      onEventStable(event)
    }
    return {
      changeValue: (next: string) => {
        run({ type: 'changeValue', value: next })
      },
      startEditing: () => {
        run({ type: 'startEditing' })
      },
      stopEditing: () => {
        run({ type: 'stopEditing' })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setIsEditing, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<ToggleableInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <ToggleableInputContext.Provider value={contextValue}>
      {children}
    </ToggleableInputContext.Provider>
  )
}
