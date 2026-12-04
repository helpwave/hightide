import type { ReactNode } from 'react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { PopUpContext } from '../../../layout/PopUp/PopUpContext'
import type { PopUpEvent } from '../../../layout/PopUp/PopUpState'
import type { SelectionOptionData, SelectionOptionInput } from '../option'
import { normalizeSelectionOptions, scrollHighlightedOption, useOptionRefs } from '../option'
import { ComboboxContext } from './ComboboxContext'
import type { ComboboxController, ComboboxIds } from './ComboboxController'
import {
  comboboxStateTransition,
  projectComboboxState,
  type ComboboxEvent,
  type ComboboxState
} from './ComboboxState'

export type ComboboxStateManagerProps<T = string> = DOMInputStateManagerProps<ComboboxState<T>, ComboboxEvent<T>> & {
  options: ReadonlyArray<SelectionOptionInput<T>>,
  children?: ReactNode,
  onItemClick?: (value: T) => void,
  isInline?: boolean,
  isAllowingNewValue?: boolean,
  onNewValueAdded?: (value: string) => void,
  hasClearIcon?: boolean,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  searchQuery?: string,
  initialSearchQuery?: string,
  onSearchQueryChange?: (searchQuery: string) => void,
  highlightedId?: string | null,
  initialHighlightedId?: string | null,
  onHighlightedIdChange?: (highlightedId: string | null) => void,
}

export function ComboboxStateManager<T = string>({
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
  options,
  onItemClick,
  isInline = false,
  isAllowingNewValue = false,
  onNewValueAdded,
  hasClearIcon = false,
  isOpen: controlledIsOpen,
  initialIsOpen = false,
  onIsOpenChange,
  searchQuery: controlledSearchQuery,
  initialSearchQuery = '',
  onSearchQueryChange,
  highlightedId: controlledHighlightedId,
  initialHighlightedId = null,
  onHighlightedIdChange,
}: ComboboxStateManagerProps<T>) {
  const normalizedOptions = useMemo(() => normalizeSelectionOptions(options), [options])
  const listRef = useRef<HTMLUListElement | null>(null)
  const searchbarRef = useRef<HTMLInputElement | null>(null)
  const generatedId = useId()
  const newValueId = `combobox-new-value-${generatedId}`
  const optionIds = useMemo(
    () => [...normalizedOptions.map((option) => option.id), newValueId],
    [normalizedOptions, newValueId]
  )
  const optionRefs = useOptionRefs(optionIds)
  const optionRefsRef = useRef(optionRefs)
  optionRefsRef.current = optionRefs
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const onItemClickStable = useStableEvent(onItemClick)
  const onNewValueAddedStable = useStableEvent(onNewValueAdded)
  const [triggerId, setTriggerId] = useState(id ?? `combobox-${generatedId}`)

  useEffect(() => {
    if (!id) return
    setTriggerId((current) => current === id ? current : id)
  }, [id])

  const ids = useMemo<ComboboxIds>(() => ({
    trigger: triggerId,
    listbox: `combobox-${generatedId}-listbox`,
    popup: `combobox-${generatedId}-popup`,
  }), [generatedId, triggerId])

  const [value, setValue] = useControllableState<T | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const [isOpen, setIsOpen] = useControllableState({
    value: controlledIsOpen,
    initialValue: initialIsOpen,
    onValueChange: onIsOpenChange,
  })
  const [searchQuery, setSearchQuery] = useControllableState({
    value: controlledSearchQuery,
    initialValue: initialSearchQuery,
    onValueChange: onSearchQueryChange,
  })
  const [highlightedId, setHighlightedId] = useControllableState<string | null>({
    value: controlledHighlightedId,
    initialValue: initialHighlightedId,
    onValueChange: onHighlightedIdChange,
  })

  const constraints = useMemo<ComboboxController<T>['constraints']>(() => ({
    interactionMode,
    options: normalizedOptions,
    isAllowingNewValue,
    newValueId,
  }), [interactionMode, isAllowingNewValue, newValueId, normalizedOptions])
  const constraintsRef = useUpdatingValueRef(constraints)

  const state = useMemo<ComboboxController<T>['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return projectComboboxState({
      value,
      isOpen,
      searchQuery,
      highlightedId,
    }, constraints)
  }, [constraints, controlledState, highlightedId, isOpen, searchQuery, value])
  const stateRef = useUpdatingValueRef(state)

  const optionById = useMemo<Readonly<Record<string, SelectionOptionData<T>>>>(() => {
    const map: Record<string, SelectionOptionData<T>> = {}
    for (const option of normalizedOptions) {
      map[option.id] = option
    }
    return map
  }, [normalizedOptions])

  const events = useMemo<ComboboxController<T>['events']>(() => {
    const apply = (event: ComboboxEvent<T>): ComboboxState<T> => {
      const current = stateRef.current
      const next = comboboxStateTransition(current, constraintsRef.current, event)
      if (next === current) return current
      setValue(next.value)
      setIsOpen(next.isOpen)
      setSearchQuery(next.searchQuery)
      setHighlightedId(next.highlightedId)
      onEventStable(event)
      return next
    }

    const addNewValue = () => {
      const currentConstraints = constraintsRef.current
      if (currentConstraints.interactionMode !== 'editable' || !currentConstraints.isAllowingNewValue) return
      const query = stateRef.current.searchQuery.trim()
      if (!query) return
      onNewValueAddedStable(query)
    }

    return {
      changeValue: (nextValue) => {
        apply({ type: 'changeValue', value: nextValue })
      },
      select: (optionId) => {
        if (constraintsRef.current.interactionMode !== 'editable') return
        if (optionId === constraintsRef.current.newValueId) {
          addNewValue()
          return
        }
        const option = constraintsRef.current.options.find((item) => item.id === optionId)
        if (!option || option.disabled) return
        apply({ type: 'select', id: optionId })
        onItemClickStable(option.value)
      },
      addNewValue,
      clear: () => {
        apply({ type: 'clear' })
      },
      setIsOpen: (open) => {
        apply({ type: 'setOpen', isOpen: open })
      },
      toggleIsOpen: () => {
        apply({ type: 'toggleOpen' })
      },
      setSearchQuery: (query) => {
        apply({ type: 'setSearch', query })
      },
      highlight: (optionId) => {
        apply({ type: 'highlight', id: optionId })
      },
      highlightFirst: () => {
        apply({ type: 'highlightFirst' })
      },
      highlightLast: () => {
        apply({ type: 'highlightLast' })
      },
      highlightNext: () => {
        apply({ type: 'highlightNext' })
      },
      highlightPrevious: () => {
        apply({ type: 'highlightPrevious' })
      },
      interactionEnd: onInteractionEndStable,
      itemClick: onItemClickStable,
      newValueAdded: onNewValueAddedStable,
    }
  }, [
    constraintsRef,
    onItemClickStable,
    onNewValueAddedStable,
    onEventStable,
    setHighlightedId,
    setIsOpen,
    setSearchQuery,
    setValue,
    stateRef,
    onInteractionEndStable,
  ])

  useEffect(() => {
    scrollHighlightedOption(state.highlightedId, optionRefsRef.current)
  }, [state.highlightedId, state.isOpen])

  const config = useMemo<ComboboxController<T>['config']>(() => ({
    inputId: ids.trigger,
    isInvalid,
    isRequired,
    isInline,
    hasClearIcon,
    ids,
    setTriggerId,
    optionRefs,
    optionById,
    listRef,
    searchbarRef,
  }), [
    hasClearIcon,
    ids,
    isInline,
    isInvalid,
    isRequired,
    optionById,
    optionRefs,
  ])

  const popUpDispatch = useCallback((event: PopUpEvent) => {
    const current = stateRef.current.isOpen
    if (event.type === 'open') {
      events.setIsOpen(true)
      return
    }
    if (event.type === 'close') {
      events.setIsOpen(false)
      return
    }
    if (event.type === 'toggle') {
      events.setIsOpen(!current)
    }
  }, [events, stateRef])

  const contextValue = useMemo<ComboboxController<T>>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <ComboboxContext.Provider value={contextValue as ComboboxController<unknown>}>
      <PopUpContext.Provider
        value={{
          state: { isOpen: state.isOpen },
          dispatch: popUpDispatch,
          popUpId: ids.popup,
          triggerId: ids.trigger,
          triggerRef: searchbarRef,
        }}
      >
        {children}
      </PopUpContext.Provider>
    </ComboboxContext.Provider>
  )
}
