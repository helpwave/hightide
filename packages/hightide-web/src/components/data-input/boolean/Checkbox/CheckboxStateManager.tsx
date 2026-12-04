import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { CheckboxContext } from './CheckboxContext'
import type { CheckboxController, CheckboxSize } from './CheckboxController'
import { checkboxStateTransition, type CheckboxEvent, type CheckboxState } from './CheckboxState'

export type CheckboxStateManagerProps = DOMInputStateManagerProps<CheckboxState, CheckboxEvent> & {
  size?: CheckboxSize,
  isIndeterminate?: boolean,
}

export function CheckboxStateManager({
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
  size = 'md',
  isIndeterminate = false,
  children,
}: CheckboxStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? false,
    onValueChange,
  })

  const state = useMemo<CheckboxController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<CheckboxController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<CheckboxController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    size,
    isIndeterminate,
  }), [generatedId, id, isIndeterminate, isInvalid, isRequired, size])

  const events = useMemo<CheckboxController['events']>(() => {
    const run = (event: CheckboxEvent) => {
      const nextState = checkboxStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next) => {
        run({ type: 'changeValue', value: next })
      },
      toggle: () => {
        run({ type: 'toggle' })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<CheckboxController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <CheckboxContext.Provider value={contextValue}>
      {children}
    </CheckboxContext.Provider>
  )
}
