import type { ReactNode, RefObject } from 'react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useControllableState, useStableEvent, useTypeAheadSearch, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { PopUpContext } from '../../../layout/PopUp/PopUpContext'
import type { PopUpEvent } from '../../../layout/PopUp/PopUpState'
import type { SelectionOptionData, SelectionOptionInput } from '../option'
import { normalizeSelectionOptions, scrollHighlightedOption, useOptionRefs } from '../option'
import { SelectContext } from './SelectContext'
import type { SelectController, SelectIconAppearance, SelectIds } from './SelectController'
import {
  idForSelectValue,
  projectSelectState,
  selectStateTransition,
  type SelectEvent,
  type SelectState
} from './SelectState'

export type { SelectIds, SelectIconAppearance } from './SelectController'

export type SelectStateManagerProps<T> = DOMInputStateManagerProps<SelectState<T>, SelectEvent<T>> & {
  options: ReadonlyArray<SelectionOptionInput<T>>,
  compareFunction?: (left: T, right: T) => boolean,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  searchQuery?: string,
  initialSearchQuery?: string,
  onSearchQueryChange?: (searchQuery: string) => void,
  highlightedId?: string | null,
  initialHighlightedId?: string | null,
  onHighlightedIdChange?: (highlightedId: string | null) => void,
  selectedId?: string | null,
  initialSelectedId?: string | null,
  onSelectedIdChange?: (selectedId: string | null) => void,
  onClose?: () => void,
  searchableThreshold?: number,
  iconAppearance?: SelectIconAppearance,
  hasClearIcon?: boolean,
  ids?: Partial<SelectIds>,
  children?: ReactNode,
}

export function SelectStateManager<T>({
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
  compareFunction,
  isOpen: controlledIsOpen,
  initialIsOpen = false,
  onIsOpenChange,
  searchQuery: controlledSearchQuery,
  initialSearchQuery = '',
  onSearchQueryChange,
  highlightedId: controlledHighlightedId,
  initialHighlightedId = null,
  onHighlightedIdChange,
  selectedId: controlledSelectedId,
  initialSelectedId,
  onSelectedIdChange,
  onClose,
  searchableThreshold = 7,
  iconAppearance = 'right',
  hasClearIcon = false,
  ids: idsOverride,
}: SelectStateManagerProps<T>) {
  const nullTrigger = useRef<HTMLElement | null>(null)
  const [triggerRef, setTriggerRef] = useState<RefObject<HTMLElement | null>>(nullTrigger)
  const normalizedOptions = useMemo(() => normalizeSelectionOptions(options), [options])
  const optionIds = useMemo(() => normalizedOptions.map((option) => option.id), [normalizedOptions])
  const optionRefs = useOptionRefs(optionIds)
  const optionRefsRef = useRef(optionRefs)
  optionRefsRef.current = optionRefs
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onCloseStable = useStableEvent(onClose)
  const onEventStable = useStableEvent(onEvent)
  const compare = compareFunction ?? Object.is

  const ids = useMemo<SelectIds>(() => ({
    trigger: idsOverride?.trigger ?? id ?? 'select-' + generatedId,
    content: idsOverride?.content ?? 'select-content-' + generatedId,
    listbox: idsOverride?.listbox ?? 'select-listbox-' + generatedId,
    searchInput: idsOverride?.searchInput ?? 'select-search-' + generatedId,
  }), [
    generatedId,
    id,
    idsOverride?.content,
    idsOverride?.listbox,
    idsOverride?.searchInput,
    idsOverride?.trigger,
  ])

  const registerTrigger = useCallback((element: RefObject<HTMLElement | null>) => {
    setTriggerRef(element)
    return () => {
      setTriggerRef(nullTrigger)
    }
  }, [])

  const [value, setValue, valueIsControlled] = useControllableState<T | null>({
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
  const [selectedId, setSelectedId] = useControllableState<string | null>({
    value: controlledSelectedId,
    initialValue: initialSelectedId !== undefined
      ? initialSelectedId
      : idForSelectValue(normalizedOptions, initialValue ?? null, compare),
    onValueChange: onSelectedIdChange,
  })

  const state = useMemo<SelectController<T>['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return projectSelectState({
      value,
      isOpen,
      searchQuery,
      highlightedId,
      selectedId: valueIsControlled
        ? idForSelectValue(normalizedOptions, value, compare)
        : selectedId,
    }, normalizedOptions)
  }, [
    compare,
    controlledState,
    highlightedId,
    isOpen,
    normalizedOptions,
    searchQuery,
    selectedId,
    value,
    valueIsControlled,
  ])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<SelectController<T>['constraints']>(() => ({
    interactionMode,
    options: normalizedOptions,
    compare,
  }), [compare, interactionMode, normalizedOptions])
  const constraintsRef = useUpdatingValueRef(constraints)

  const optionById = useMemo<Readonly<Record<string, SelectionOptionData<T>>>>(() => {
    const map: Record<string, SelectionOptionData<T>> = {}
    for (const option of normalizedOptions) {
      map[option.id] = option
    }
    return map
  }, [normalizedOptions])

  const hasSearch = normalizedOptions.length >= searchableThreshold
  const enabledVisibleOptions = useMemo(
    () => state.visibleOptions.filter((option) => !option.disabled),
    [state.visibleOptions]
  )

  const actionsRef = useRef<SelectController<T>['events'] | null>(null)
  const typeaheadRef = useRef<(key: string) => void>(() => undefined)

  const { addToTypeAhead, reset: resetTypeAhead } = useTypeAheadSearch({
    options: enabledVisibleOptions,
    resetTimer: 500,
    toString: (option) => option.label,
    onResultChange: (option) => {
      if (!option) return
      actionsRef.current?.highlight(option.id)
    },
  })
  typeaheadRef.current = addToTypeAhead

  const events = useMemo<SelectController<T>['events']>(() => {
    const apply = (event: SelectEvent<T>): SelectState<T> => {
      const current = stateRef.current
      const next = selectStateTransition(current, constraintsRef.current, event)
      if (next === current) return current
      setValue(next.value)
      setIsOpen(next.isOpen)
      setSearchQuery(next.searchQuery)
      setHighlightedId(next.highlightedId)
      setSelectedId(next.selectedId)
      onEventStable(event)
      return next
    }

    return {
      changeValue: (nextValue) => {
        apply({ type: 'changeValue', value: nextValue })
      },
      select: (optionId) => {
        apply({ type: 'select', id: optionId })
      },
      clear: () => {
        apply({ type: 'clear' })
      },
      setIsOpen: (open, behavior) => {
        const current = stateRef.current
        const next = apply({ type: 'setOpen', isOpen: open, behavior })
        if (current.isOpen && !next.isOpen) onCloseStable()
      },
      toggleIsOpen: (behavior) => {
        const current = stateRef.current
        const next = apply({ type: 'toggleOpen', behavior })
        if (current.isOpen && !next.isOpen) onCloseStable()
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
      typeahead: (key) => {
        if (constraintsRef.current.interactionMode === 'disabled') return
        typeaheadRef.current(key)
      },
      interactionEnd: onInteractionEndStable,
      close: onCloseStable,
    }
  }, [
    constraintsRef,
    onCloseStable,
    onEventStable,
    setHighlightedId,
    setIsOpen,
    setSearchQuery,
    setSelectedId,
    setValue,
    stateRef,
    onInteractionEndStable,
  ])

  useEffect(() => {
    if (!state.isOpen) resetTypeAhead()
  }, [resetTypeAhead, state.isOpen])

  useEffect(() => {
    if (interactionMode === 'disabled') return
    if (hasSearch) return
    if (searchQuery === '') return
    actionsRef.current?.setSearchQuery('')
  }, [hasSearch, interactionMode, searchQuery])

  useEffect(() => {
    scrollHighlightedOption(state.highlightedId, optionRefsRef.current)
  }, [state.highlightedId, state.isOpen])

  const config = useMemo<SelectController<T>['config']>(() => ({
    inputId: ids.trigger,
    isInvalid,
    isRequired,
    iconAppearance,
    hasClearIcon,
    hasSearch,
    searchableThreshold,
    ids,
    optionRefs,
    optionById,
    triggerRef,
    registerTrigger,
  }), [
    hasClearIcon,
    hasSearch,
    iconAppearance,
    ids,
    isInvalid,
    isRequired,
    optionById,
    optionRefs,
    registerTrigger,
    searchableThreshold,
    triggerRef,
  ])

  actionsRef.current = events

  const popUpDispatch = useCallback((event: PopUpEvent) => {
    if (event.type === 'open') {
      actionsRef.current?.setIsOpen(true)
      return
    }
    if (event.type === 'close') {
      actionsRef.current?.setIsOpen(false)
      return
    }
    if (event.type === 'toggle') {
      actionsRef.current?.toggleIsOpen()
    }
  }, [])

  const contextValue = useMemo<SelectController<T>>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <SelectContext.Provider value={contextValue as SelectController<unknown>}>
      <PopUpContext.Provider
        value={{
          state: { isOpen: state.isOpen },
          dispatch: popUpDispatch,
          popUpId: ids.content,
          triggerId: ids.trigger,
          triggerRef,
        }}
      >
        {children}
      </PopUpContext.Provider>
    </SelectContext.Provider>
  )
}
