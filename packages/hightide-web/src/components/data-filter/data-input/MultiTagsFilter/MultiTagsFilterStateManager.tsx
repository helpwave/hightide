import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { FilterOperatorTags } from '../../filter-operator'
import {
  filterStateTransition,
  type FilterConstraints,
  type FilterEvent,
  type FilterInputValue,
  type FilterStateManagerProps
} from '../filter-value'
import {
  MultiTagsFilterContext,
  type FilterTagOption,
  type MultiTagsFilterController
} from './MultiTagsFilterContext'

export type MultiTagsFilterStateManagerProps = FilterStateManagerProps<FilterOperatorTags> & {
  tags?: ReadonlyArray<FilterTagOption>,
}

const defaultValue: FilterInputValue<FilterOperatorTags> = {
  operator: 'contains',
  parameter: {},
}

const emptyTags: ReadonlyArray<FilterTagOption> = []

export function MultiTagsFilterStateManager({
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
}: MultiTagsFilterStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<FilterInputValue<FilterOperatorTags>>({
    value: controlledValue,
    initialValue: initialValue ?? defaultValue,
    onValueChange,
  })

  const state = useMemo<MultiTagsFilterController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FilterConstraints>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<MultiTagsFilterController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    operatorOverrides,
    tags,
  }), [generatedId, id, isInvalid, isRequired, operatorOverrides, tags])

  const events = useMemo<MultiTagsFilterController['events']>(() => ({
    changeValue: (nextValue: FilterInputValue<FilterOperatorTags>) => {
      const event: FilterEvent<FilterOperatorTags> = { type: 'changeValue', value: nextValue }
      const nextState = filterStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<MultiTagsFilterController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <MultiTagsFilterContext.Provider value={contextValue}>
      {children}
    </MultiTagsFilterContext.Provider>
  )
}
