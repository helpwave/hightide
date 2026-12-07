import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { FilterOperatorTagsSingle } from '../../filter-operator'
import {
  filterStateTransition,
  type FilterConstraints,
  type FilterEvent,
  type FilterInputValue,
  type FilterStateManagerProps
} from '../filter-value'
import {
  SingleTagFilterContext,
  type FilterTagOption,
  type SingleTagFilterController
} from './SingleTagFilterContext'

export type SingleTagFilterStateManagerProps = FilterStateManagerProps<FilterOperatorTagsSingle> & {
  tags?: ReadonlyArray<FilterTagOption>,
}

const defaultValue: FilterInputValue<FilterOperatorTagsSingle> = {
  operator: 'contains',
  parameter: {},
}

const emptyTags: ReadonlyArray<FilterTagOption> = []

export function SingleTagFilterStateManager({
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
  tags = emptyTags,
  operatorOverrides,
  children,
}: SingleTagFilterStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<FilterInputValue<FilterOperatorTagsSingle>>({
    value: controlledValue,
    initialValue: initialValue ?? defaultValue,
    onValueChange,
  })

  const state = useMemo<SingleTagFilterController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FilterConstraints>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<SingleTagFilterController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    operatorOverrides,
    tags,
  }), [generatedId, id, isInvalid, isRequired, operatorOverrides, tags])

  const events = useMemo<SingleTagFilterController['events']>(() => ({
    changeValue: (nextValue: FilterInputValue<FilterOperatorTagsSingle>) => {
      const event: FilterEvent<FilterOperatorTagsSingle> = { type: 'changeValue', value: nextValue }
      const nextState = filterStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<SingleTagFilterController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <SingleTagFilterContext.Provider value={contextValue}>
      {children}
    </SingleTagFilterContext.Provider>
  )
}
