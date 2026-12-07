import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { SwitchContext } from './SwitchContext'
import type { SwitchController } from './SwitchController'
import { switchStateTransition, type SwitchEvent, type SwitchState } from './SwitchState'

export type SwitchStateManagerProps = DOMInputStateManagerProps<SwitchState, SwitchEvent>

export function SwitchStateManager({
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
}: SwitchStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? false,
    onValueChange,
  })

  const state = useMemo<SwitchController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<SwitchController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<SwitchController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const events = useMemo<SwitchController['events']>(() => {
    const run = (event: SwitchEvent) => {
      const nextState = switchStateTransition(stateRef.current, constraintsRef.current, event)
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

  const contextValue = useMemo<SwitchController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <SwitchContext.Provider value={contextValue}>
      {children}
    </SwitchContext.Provider>
  )
}
