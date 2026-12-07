import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { NumberInputContext } from './NumberInputContext'
import type { NumberInputController } from './NumberInputController'
import { numberInputStateTransition, type NumberInputEvent, type NumberInputState } from './NumberInputState'

export type NumberInputStateManagerProps = DOMInputStateManagerProps<NumberInputState, NumberInputEvent> & {
  minimum?: number,
  maximum?: number,
  approximateMaxCharacters?: number,
  formatDisplayedValue?: (value: number) => string,
  parseDisplayedValue?: (rawValue: string) => number | undefined,
}

export function NumberInputStateManager({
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
  minimum,
  maximum,
  approximateMaxCharacters = 6,
  formatDisplayedValue,
  parseDisplayedValue,
  children,
}: NumberInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? 0,
    onValueChange,
  })

  const state = useMemo<NumberInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<NumberInputController['constraints']>(() => ({
    interactionMode,
    minimum,
    maximum,
  }), [interactionMode, maximum, minimum])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<NumberInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    approximateMaxCharacters,
    formatDisplayedValue,
    parseDisplayedValue,
  }), [approximateMaxCharacters, formatDisplayedValue, generatedId, id, isInvalid, isRequired, parseDisplayedValue])

  const events = useMemo<NumberInputController['events']>(() => {
    const run = (event: NumberInputEvent) => {
      const nextState = numberInputStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: number) => {
        run({ type: 'changeValue', value: next })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<NumberInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <NumberInputContext.Provider value={contextValue}>
      {children}
    </NumberInputContext.Provider>
  )
}
