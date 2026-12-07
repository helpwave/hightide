import type { ReactNode } from 'react'
import { useCallback, useEffect, useId, useMemo, useRef } from 'react'
import { useControllableState, useStableEvent, useTypeAheadSearch, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { PopUpContext } from '../../../layout/PopUp/PopUpContext'
import type { PopUpEvent } from '../../../layout/PopUp/PopUpState'
import type { SelectionOptionData, SelectionOptionInput } from '../option'
import { normalizeSelectionOptions, scrollHighlightedOption, useOptionRefs } from '../option'
import { MultiSelectContext } from './MultiSelectContext'
import type { MultiSelectController, MultiSelectIconAppearance, MultiSelectIds } from './MultiSelectController'
import {
  idsForMultiSelectValue,
  multiSelectStateTransition,
  projectMultiSelectState,
  sameMultiSelectIds,
  sameMultiSelectValues,
  type MultiSelectEvent,
  type MultiSelectState
} from './MultiSelectState'

export type { MultiSelectIconAppearance, MultiSelectIds } from './MultiSelectController'
export type { MultiSelectEvent } from './MultiSelectState'

export type MultiSelectStateManagerProps<T> = DOMInputStateManagerProps<MultiSelectState<T>, MultiSelectEvent<T>> & {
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
  selectedIds?: readonly string[],
  initialSelectedIds?: readonly string[],
  onSelectedIdsChange?: (selectedIds: readonly string[]) => void,
  onClose?: () => void,
  searchableThreshold?: number,
  iconAppearance?: MultiSelectIconAppearance,
  hasClearIcon?: boolean,
  ids?: Partial<MultiSelectIds>,
  children?: ReactNode,
}

export function MultiSelectStateManager<T>({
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
  selectedIds: controlledSelectedIds,
  initialSelectedIds,
  onSelectedIdsChange,
  onClose,
  searchableThreshold = 7,
  iconAppearance = 'right',
  hasClearIcon = false,
  ids: idsOverride,
}: MultiSelectStateManagerProps<T>) {
  const triggerRef = useRef<HTMLElement | null>(null)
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

  const ids = useMemo<MultiSelectIds>(() => ({
    trigger: idsOverride?.trigger ?? id ?? 'multi-select-' + generatedId,
    content: idsOverride?.content ?? 'multi-select-content-' + generatedId,
    listbox: idsOverride?.listbox ?? 'multi-select-listbox-' + generatedId,
    searchInput: idsOverride?.searchInput ?? 'multi-select-search-' + generatedId,
  }), [
    generatedId,
    id,
    idsOverride?.content,
    idsOverride?.listbox,
    idsOverride?.searchInput,
    idsOverride?.trigger,
  ])

  const [value, setValue, valueIsControlled] = useControllableState<readonly T[]>({
    value: controlledValue,
    initialValue: initialValue ?? [],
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
  const [selectedIds, setSelectedIds] = useControllableState<readonly string[]>({
    value: controlledSelectedIds,
    initialValue: initialSelectedIds !== undefined
      ? initialSelectedIds
      : idsForMultiSelectValue(normalizedOptions, initialValue ?? [], compare),
    onValueChange: onSelectedIdsChange,
  })

  const state = useMemo<MultiSelectController<T>['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return projectMultiSelectState({
      value,
      isOpen,
      searchQuery,
      highlightedId,
      selectedIds: valueIsControlled
        ? idsForMultiSelectValue(normalizedOptions, value, compare)
        : selectedIds,
    }, normalizedOptions)
  }, [
    compare,
    controlledState,
    highlightedId,
    isOpen,
    normalizedOptions,
    searchQuery,
    selectedIds,
    value,
    valueIsControlled,
  ])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<MultiSelectController<T>['constraints']>(() => ({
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

  const actionsRef = useRef<MultiSelectController<T>['events'] | null>(null)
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

  const events = useMemo<MultiSelectController<T>['events']>(() => {
    const apply = (event: MultiSelectEvent<T>): MultiSelectState<T> => {
      const current = stateRef.current
      const next = multiSelectStateTransition(current, constraintsRef.current, event)
      if (next === current) return current
      setValue((currentValue) => sameMultiSelectValues(currentValue, next.value) ? currentValue : next.value)
      setIsOpen(next.isOpen)
      setSearchQuery(next.searchQuery)
      setHighlightedId(next.highlightedId)
      setSelectedIds((currentIds) => sameMultiSelectIds(currentIds, next.selectedIds) ? currentIds : next.selectedIds)
      onEventStable(event)
      return next
    }

    return {
      changeValue: (nextValue) => {
        apply({ type: 'changeValue', value: nextValue })
      },
      toggle: (optionId, selected) => {
        apply({ type: 'toggle', id: optionId, selected })
      },
      clear: () => {
        if (constraintsRef.current.interactionMode !== 'editable') return
        apply({ type: 'clear' })
        onCloseStable()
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
    setSelectedIds,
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

  const config = useMemo<MultiSelectController<T>['config']>(() => ({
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
  }), [
    hasClearIcon,
    hasSearch,
    iconAppearance,
    ids,
    isInvalid,
    isRequired,
    optionById,
    optionRefs,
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

  const contextValue = useMemo<MultiSelectController<T>>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <MultiSelectContext.Provider value={contextValue as MultiSelectController<unknown>}>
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
    </MultiSelectContext.Provider>
  )
}
