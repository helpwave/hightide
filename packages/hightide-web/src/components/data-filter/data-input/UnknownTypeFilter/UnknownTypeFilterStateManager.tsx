import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { FilterOperatorUnknownType } from '../../filter-operator'
import {
  filterStateTransition,
  type FilterConstraints,
  type FilterEvent,
  type FilterInputValue,
  type FilterStateManagerProps
} from '../filter-value'
import { UnknownTypeFilterContext, type UnknownTypeFilterController } from './UnknownTypeFilterContext'

export type UnknownTypeFilterStateManagerProps = FilterStateManagerProps<FilterOperatorUnknownType>

const defaultValue: FilterInputValue<FilterOperatorUnknownType> = {
  operator: 'isNotUndefined',
  parameter: {},
}

export function UnknownTypeFilterStateManager({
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
}: UnknownTypeFilterStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<FilterInputValue<FilterOperatorUnknownType>>({
    value: controlledValue,
    initialValue: initialValue ?? defaultValue,
    onValueChange,
  })

  const state = useMemo<UnknownTypeFilterController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FilterConstraints>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<UnknownTypeFilterController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    operatorOverrides,
  }), [generatedId, id, isInvalid, isRequired, operatorOverrides])

  const events = useMemo<UnknownTypeFilterController['events']>(() => ({
    changeValue: (nextValue: FilterInputValue<FilterOperatorUnknownType>) => {
      const event: FilterEvent<FilterOperatorUnknownType> = { type: 'changeValue', value: nextValue }
      const nextState = filterStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<UnknownTypeFilterController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <UnknownTypeFilterContext.Provider value={contextValue}>
      {children}
    </UnknownTypeFilterContext.Provider>
  )
}
