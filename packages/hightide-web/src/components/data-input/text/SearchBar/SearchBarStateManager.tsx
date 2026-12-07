import { useId, useMemo } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { SearchBarContext } from './SearchBarContext'
import type { SearchBarController } from './SearchBarController'
import { searchBarStateTransition, type SearchBarEvent, type SearchBarState } from './SearchBarState'

export type SearchBarStateManagerProps = DOMInputStateManagerProps<SearchBarState, SearchBarEvent> & {
  onSearch: (value: string) => void,
}

export function SearchBarStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onSearch,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: SearchBarStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onSearchStable = useStableEvent(onSearch)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? '',
    onValueChange,
  })

  const state = useMemo<SearchBarController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<SearchBarController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<SearchBarController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const events = useMemo(() => {
    const run = (event: SearchBarEvent) => {
      const nextState = searchBarStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next) => {
        run({ type: 'changeValue', value: next })
      },
      interactionEnd: onInteractionEndStable,
      search: onSearchStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable, onSearchStable])

  const contextValue = useMemo<SearchBarController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <SearchBarContext.Provider value={contextValue}>
      {children}
    </SearchBarContext.Provider>
  )
}
