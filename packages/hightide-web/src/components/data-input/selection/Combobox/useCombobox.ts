import { useCallback, useMemo } from 'react'
import { useListNavigation } from '@helpwave/hightide-utils/hooks'
import { useControllableState } from '@helpwave/hightide-utils/hooks'
import { useSearch } from '@helpwave/hightide-utils/hooks'

export interface UseComboboxOption {
  id: string,
  label?: string,
  disabled?: boolean,
}

export interface UseComboboxOptions {
  options: ReadonlyArray<UseComboboxOption>,
  searchQuery?: string,
  onSearchQueryChange?: (query: string) => void,
  initialSearchQuery?: string,
  allowNewValue?: boolean,
  newValueOptionId?: string,
}

export interface UseComboboxState {
  searchQuery: string,
  highlightedId: string | null,
}

export interface UseComboboxComputedState {
  visibleOptionIds: ReadonlyArray<string>,
}

export interface UseComboboxActions {
  setSearchQuery: (query: string) => void,
  highlightFirst: () => void,
  highlightLast: () => void,
  highlightNext: () => void,
  highlightPrevious: () => void,
  highlightItem: (id: string) => void,
}

export interface UseComboboxReturn extends UseComboboxState, UseComboboxComputedState, UseComboboxActions { }

export function useCombobox({
  options,
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
  initialSearchQuery = '',
  allowNewValue = false,
  newValueOptionId,
}: UseComboboxOptions): UseComboboxReturn {
  const [searchQuery, setSearchQuery] = useControllableState({
    value: controlledSearchQuery,
    onValueChange: onSearchQueryChange,
    initialValue: initialSearchQuery,
  })

  const { searchResult: visibleOptions } = useSearch({
    items: options,
    searchQuery: searchQuery ?? '',
    toTags: useCallback((o: UseComboboxOption) => o.label ? [o.label] : [], []),
  })

  const includeNewValue = allowNewValue && !!newValueOptionId && (searchQuery ?? '').trim().length > 0

  const visibleOptionIds = useMemo(() => {
    const ids = visibleOptions.map((option) => option.id)
    if (includeNewValue && newValueOptionId && !ids.includes(newValueOptionId)) {
      ids.push(newValueOptionId)
    }
    return ids
  }, [includeNewValue, newValueOptionId, visibleOptions])

  const enabledOptionIds = useMemo(() => {
    const ids = visibleOptions.filter((option) => !option.disabled).map((option) => option.id)
    if (includeNewValue && newValueOptionId && !ids.includes(newValueOptionId)) {
      ids.push(newValueOptionId)
    }
    return ids
  }, [includeNewValue, newValueOptionId, visibleOptions])

  const listNav = useListNavigation({ options: enabledOptionIds })

  const highlightItem = useCallback(
    (id: string) => {
      if (!enabledOptionIds.includes(id)) return
      listNav.highlight(id)
    },
    [enabledOptionIds, listNav]
  )

  const state: UseComboboxState = useMemo(
    () => ({
      searchQuery: searchQuery ?? '',
      highlightedId: listNav.highlightedId,
    }),
    [searchQuery, listNav.highlightedId]
  )

  const computedState: UseComboboxComputedState = useMemo(
    () => ({ visibleOptionIds }),
    [visibleOptionIds]
  )

  const actions: UseComboboxActions = useMemo(
    () => ({
      setSearchQuery,
      highlightFirst: listNav.first,
      highlightLast: listNav.last,
      highlightNext: listNav.next,
      highlightPrevious: listNav.previous,
      highlightItem,
    }),
    [setSearchQuery, listNav.first, listNav.last, listNav.next, listNav.previous, highlightItem]
  )

  return useMemo(
    (): UseComboboxReturn => ({
      ...state,
      ...computedState,
      ...actions,
    }),
    [state, computedState, actions]
  )
}
