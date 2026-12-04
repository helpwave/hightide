import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { FilterOperatorNumber } from '../../filter-operator'
import {
  filterStateTransition,
  type FilterConstraints,
  type FilterEvent,
  type FilterInputValue,
  type FilterStateManagerProps
} from '../filter-value'
import { NumberFilterContext, type NumberFilterController } from './NumberFilterContext'

export type NumberFilterStateManagerProps = FilterStateManagerProps<FilterOperatorNumber>

const defaultValue: FilterInputValue<FilterOperatorNumber> = {
  operator: 'between',
  parameter: {},
}

export function NumberFilterStateManager({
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
  operatorOverrides,
  children,
}: NumberFilterStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<FilterInputValue<FilterOperatorNumber>>({
    value: controlledValue,
    initialValue: initialValue ?? defaultValue,
    onValueChange,
  })

  const state = useMemo<NumberFilterController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FilterConstraints>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<NumberFilterController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    operatorOverrides,
  }), [generatedId, id, isInvalid, isRequired, operatorOverrides])

  const events = useMemo<NumberFilterController['events']>(() => ({
    changeValue: (nextValue: FilterInputValue<FilterOperatorNumber>) => {
      const event: FilterEvent<FilterOperatorNumber> = { type: 'changeValue', value: nextValue }
      const nextState = filterStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<NumberFilterController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <NumberFilterContext.Provider value={contextValue}>
      {children}
    </NumberFilterContext.Provider>
  )
}
