import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { FilterOperatorText } from '../../filter-operator'
import {
  filterStateTransition,
  type FilterConstraints,
  type FilterEvent,
  type FilterInputValue,
  type FilterStateManagerProps
} from '../filter-value'
import { TextFilterContext, type TextFilterController } from './TextFilterContext'

export type TextFilterStateManagerProps = FilterStateManagerProps<FilterOperatorText>

const defaultValue: FilterInputValue<FilterOperatorText> = {
  operator: 'contains',
  parameter: {},
}

export function TextFilterStateManager({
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
}: TextFilterStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<FilterInputValue<FilterOperatorText>>({
    value: controlledValue,
    initialValue: initialValue ?? defaultValue,
    onValueChange,
  })

  const state = useMemo<TextFilterController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FilterConstraints>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<TextFilterController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    operatorOverrides,
  }), [generatedId, id, isInvalid, isRequired, operatorOverrides])

  const events = useMemo<TextFilterController['events']>(() => ({
    changeValue: (nextValue: FilterInputValue<FilterOperatorText>) => {
      const event: FilterEvent<FilterOperatorText> = { type: 'changeValue', value: nextValue }
      const nextState = filterStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<TextFilterController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <TextFilterContext.Provider value={contextValue}>
      {children}
    </TextFilterContext.Provider>
  )
}
