import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { InsideLabelInputContext } from './InsideLabelInputContext'
import type { InsideLabelInputController } from './InsideLabelInputController'
import {
  insideLabelInputStateTransition,
  type InsideLabelInputEvent,
  type InsideLabelInputState
} from './InsideLabelInputState'

export type InsideLabelInputStateManagerProps = DOMInputStateManagerProps<InsideLabelInputState, InsideLabelInputEvent> & {
  isFocused?: boolean,
  initialIsFocused?: boolean,
  onIsFocusedChange?: (isFocused: boolean) => void,
}

export function InsideLabelInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  isFocused: controlledIsFocused,
  initialIsFocused,
  onIsFocusedChange,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: InsideLabelInputStateManagerProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? '',
    onValueChange,
  })
  const [isFocused, setIsFocused] = useControllableState({
    value: controlledIsFocused,
    initialValue: initialIsFocused ?? false,
    onValueChange: onIsFocusedChange,
  })

  const state = useMemo<InsideLabelInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      isFocused,
    }
  }, [controlledState, isFocused, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<InsideLabelInputController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<InsideLabelInputController['config']>(() => ({
    inputId,
    labelId: `${inputId}-label`,
    isInvalid,
    isRequired,
  }), [inputId, isInvalid, isRequired])

  const events = useMemo<InsideLabelInputController['events']>(() => {
    const run = (event: InsideLabelInputEvent) => {
      const nextState = insideLabelInputStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      setIsFocused(nextState.isFocused)
      onEventStable(event)
    }
    return {
      changeValue: (next: string) => {
        run({ type: 'changeValue', value: next })
      },
      focus: () => {
        run({ type: 'focus' })
      },
      blur: () => {
        run({ type: 'blur' })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setIsFocused, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<InsideLabelInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <InsideLabelInputContext.Provider value={contextValue}>
      {children}
    </InsideLabelInputContext.Provider>
  )
}
