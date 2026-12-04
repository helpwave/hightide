import { MultiSearchWithMapping } from '@helpwave/hightide-utils/utils'
import type { SelectionOptionData } from '../option'
import type { MultiSelectController } from './MultiSelectController'

export type UseMultiSelectFirstHighlightBehavior = 'first' | 'last'

export type MultiSelectState<T> = MultiSelectController<T>['state']
export type MultiSelectConstraints<T> = MultiSelectController<T>['constraints']

export type MultiSelectEvent<T> =
  | { type: 'changeValue', value: readonly T[] }
  | { type: 'toggle', id: string, selected?: boolean }
  | { type: 'clear' }
  | { type: 'setOpen', isOpen: boolean, behavior?: UseMultiSelectFirstHighlightBehavior }
  | { type: 'toggleOpen', behavior?: UseMultiSelectFirstHighlightBehavior }
  | { type: 'setSearch', query: string }
  | { type: 'highlight', id: string }
  | { type: 'highlightFirst' }
  | { type: 'highlightLast' }
  | { type: 'highlightNext' }
  | { type: 'highlightPrevious' }

type MultiSelectStored<T> = {
  value: readonly T[],
  isOpen: boolean,
  searchQuery: string,
  highlightedId: string | null,
  selectedIds: readonly string[],
}

function matchingOptions<T>(
  options: readonly SelectionOptionData<T>[],
  searchQuery: string
): SelectionOptionData<T>[] {
  const query = searchQuery.trim()
  if (!query) return [...options]
  return MultiSearchWithMapping(searchQuery, [...options], (option) => [option.label])
}

function navigableIds<T>(options: readonly SelectionOptionData<T>[]): string[] {
  return options.filter((option) => !option.disabled).map((option) => option.id)
}

function filterKnownIds<T>(
  options: readonly SelectionOptionData<T>[],
  selectedIds: readonly string[]
): string[] {
  const known = new Set(options.map((option) => option.id))
  const resolved: string[] = []
  for (const id of selectedIds) {
    if (!known.has(id) || resolved.includes(id)) continue
    resolved.push(id)
  }
  return resolved
}

export function idsForMultiSelectValue<T>(
  options: readonly SelectionOptionData<T>[],
  value: readonly T[],
  compare: (left: T, right: T) => boolean
): string[] {
  const ids: string[] = []
  for (const item of value) {
    const match = options.find((option) => compare(option.value, item))
    if (match && !ids.includes(match.id)) ids.push(match.id)
  }
  return ids
}

function valuesFromIds<T>(
  options: readonly SelectionOptionData<T>[],
  selectedIds: readonly string[],
  previous: readonly T[]
): readonly T[] {
  const next: T[] = []
  for (const id of selectedIds) {
    const option = options.find((item) => item.id === id)
    if (option) next.push(option.value)
  }
  if (next.length === previous.length && next.every((item, index) => Object.is(item, previous[index]))) {
    return previous
  }
  return next
}

function resolveHighlightedId(
  visibleOptions: readonly SelectionOptionData<unknown>[],
  highlightedId: string | null,
  selectedIds: readonly string[]
): string | null {
  const navigable = navigableIds(visibleOptions)
  if (navigable.length === 0) return null
  if (highlightedId != null && navigable.includes(highlightedId)) return highlightedId
  const selected = selectedIds.find((id) => navigable.includes(id))
  if (selected != null) return selected
  return navigable[0]
}

function project<T>(
  stored: MultiSelectStored<T>,
  options: readonly SelectionOptionData<T>[]
): MultiSelectState<T> {
  const visibleOptions = matchingOptions(options, stored.searchQuery)
  const selectedIds = filterKnownIds(options, stored.selectedIds)
  const highlightedId = resolveHighlightedId(visibleOptions, stored.highlightedId, selectedIds)
  const value = valuesFromIds(options, selectedIds, stored.value)
  return {
    value,
    isOpen: stored.isOpen,
    searchQuery: stored.searchQuery,
    highlightedId,
    selectedIds,
    visibleOptions,
  }
}

function storedFrom<T>(state: MultiSelectState<T>): MultiSelectStored<T> {
  return {
    value: state.value,
    isOpen: state.isOpen,
    searchQuery: state.searchQuery,
    highlightedId: state.highlightedId,
    selectedIds: state.selectedIds,
  }
}

function sameIds(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function sameProjection<T>(state: MultiSelectState<T>, next: MultiSelectState<T>): boolean {
  return next.value === state.value
    && next.isOpen === state.isOpen
    && next.searchQuery === state.searchQuery
    && next.highlightedId === state.highlightedId
    && sameIds(next.selectedIds, state.selectedIds)
    && next.visibleOptions.length === state.visibleOptions.length
    && next.visibleOptions.every((option, index) => option === state.visibleOptions[index])
}

function publish<T>(
  state: MultiSelectState<T>,
  stored: MultiSelectStored<T>,
  options: readonly SelectionOptionData<T>[]
): MultiSelectState<T> {
  const next = project(stored, options)
  if (sameProjection(state, next)) return state
  return next
}

function highlightForOpen<T>(
  options: readonly SelectionOptionData<T>[],
  state: MultiSelectState<T>,
  behavior: UseMultiSelectFirstHighlightBehavior
): string | null {
  const navigable = navigableIds(matchingOptions(options, state.searchQuery))
  if (navigable.length === 0) return null
  const selected = behavior === 'last'
    ? [...state.selectedIds].reverse().find((id) => navigable.includes(id))
    : state.selectedIds.find((id) => navigable.includes(id))
  if (selected != null) return selected
  return behavior === 'last' ? navigable[navigable.length - 1] : navigable[0]
}

function withOpen<T>(
  state: MultiSelectState<T>,
  options: readonly SelectionOptionData<T>[],
  isOpen: boolean,
  behavior: UseMultiSelectFirstHighlightBehavior = 'first'
): MultiSelectState<T> {
  if (isOpen) {
    return publish(state, {
      ...storedFrom(state),
      isOpen: true,
      highlightedId: highlightForOpen(options, state, behavior),
    }, options)
  }
  return publish(state, {
    ...storedFrom(state),
    isOpen: false,
    searchQuery: '',
  }, options)
}

function moveHighlight<T>(
  state: MultiSelectState<T>,
  options: readonly SelectionOptionData<T>[],
  direction: 'next' | 'previous' | 'first' | 'last'
): MultiSelectState<T> {
  const navigable = navigableIds(matchingOptions(options, state.searchQuery))
  if (navigable.length === 0) {
    return publish(state, { ...storedFrom(state), highlightedId: null }, options)
  }
  if (navigable.length === 1) {
    return publish(state, { ...storedFrom(state), highlightedId: navigable[0] }, options)
  }
  const current = state.highlightedId != null && navigable.includes(state.highlightedId)
    ? state.highlightedId
    : navigable[0]
  const index = navigable.indexOf(current)
  let highlightedId = current
  if (direction === 'first') highlightedId = navigable[0]
  else if (direction === 'last') highlightedId = navigable[navigable.length - 1]
  else if (direction === 'next') highlightedId = navigable[(index + 1) % navigable.length]
  else highlightedId = navigable[index <= 0 ? navigable.length - 1 : index - 1]
  return publish(state, { ...storedFrom(state), highlightedId }, options)
}

function isValueWrite<T>(event: MultiSelectEvent<T>): boolean {
  return event.type === 'changeValue' || event.type === 'toggle' || event.type === 'clear'
}

export function sameMultiSelectIds(left: readonly string[], right: readonly string[]): boolean {
  return sameIds(left, right)
}

export function sameMultiSelectValues<T>(left: readonly T[], right: readonly T[]): boolean {
  return left.length === right.length && left.every((item, index) => Object.is(item, right[index]))
}

export function multiSelectStateTransition<T>(
  state: MultiSelectState<T>,
  constraints: MultiSelectConstraints<T>,
  event: MultiSelectEvent<T>
): MultiSelectState<T> {
  if (constraints.interactionMode === 'disabled') return state
  if (isValueWrite(event) && constraints.interactionMode !== 'editable') return state

  const options = constraints.options
  switch (event.type) {
  case 'changeValue':
    return publish(state, {
      ...storedFrom(state),
      value: event.value,
      selectedIds: idsForMultiSelectValue(options, event.value, constraints.compare),
    }, options)
  case 'toggle': {
    const option = options.find((item) => item.id === event.id)
    if (!option || option.disabled) return state
    const selected = event.selected ?? !state.selectedIds.includes(option.id)
    const selectedIds = selected
      ? state.selectedIds.includes(option.id) ? state.selectedIds : [...state.selectedIds, option.id]
      : state.selectedIds.filter((id) => id !== option.id)
    const navigable = navigableIds(matchingOptions(options, state.searchQuery))
    return publish(state, {
      ...storedFrom(state),
      selectedIds,
      highlightedId: navigable.includes(option.id) ? option.id : state.highlightedId,
    }, options)
  }
  case 'clear':
    return publish(state, {
      ...storedFrom(state),
      value: [],
      selectedIds: [],
      isOpen: false,
      searchQuery: '',
    }, options)
  case 'setOpen':
    return withOpen(state, options, event.isOpen, event.behavior)
  case 'toggleOpen':
    return withOpen(state, options, !state.isOpen, event.behavior)
  case 'setSearch':
    return publish(state, { ...storedFrom(state), searchQuery: event.query }, options)
  case 'highlight':
    if (!navigableIds(matchingOptions(options, state.searchQuery)).includes(event.id)) return state
    return publish(state, { ...storedFrom(state), highlightedId: event.id }, options)
  case 'highlightFirst':
    return moveHighlight(state, options, 'first')
  case 'highlightLast':
    return moveHighlight(state, options, 'last')
  case 'highlightNext':
    return moveHighlight(state, options, 'next')
  case 'highlightPrevious':
    return moveHighlight(state, options, 'previous')
  }
}

export function projectMultiSelectState<T>(
  stored: MultiSelectStored<T>,
  options: readonly SelectionOptionData<T>[]
): MultiSelectState<T> {
  return project(stored, options)
}
