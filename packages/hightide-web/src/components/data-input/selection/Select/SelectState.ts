import { MultiSearchWithMapping } from '@helpwave/hightide-utils/utils'
import type { SelectionOptionData } from '../option'
import type { SelectController } from './SelectController'

export type UseSelectFirstHighlightBehavior = 'first' | 'last'

export type SelectState<T> = SelectController<T>['state']
export type SelectConstraints<T> = SelectController<T>['constraints']

export type SelectEvent<T> =
  | { type: 'changeValue', value: T | null }
  | { type: 'select', id: string }
  | { type: 'clear' }
  | { type: 'setOpen', isOpen: boolean, behavior?: UseSelectFirstHighlightBehavior }
  | { type: 'toggleOpen', behavior?: UseSelectFirstHighlightBehavior }
  | { type: 'setSearch', query: string }
  | { type: 'highlight', id: string }
  | { type: 'highlightFirst' }
  | { type: 'highlightLast' }
  | { type: 'highlightNext' }
  | { type: 'highlightPrevious' }

type SelectStored<T> = {
  value: T | null,
  isOpen: boolean,
  searchQuery: string,
  highlightedId: string | null,
  selectedId: string | null,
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

function hasOption<T>(options: readonly SelectionOptionData<T>[], id: string | null): id is string {
  return id != null && options.some((option) => option.id === id)
}

function resolveSelectedId<T>(
  options: readonly SelectionOptionData<T>[],
  selectedId: string | null
): string | null {
  if (selectedId == null) return null
  if (hasOption(options, selectedId)) return selectedId
  return (options.find((option) => !option.disabled) ?? options[0])?.id ?? null
}

function resolveHighlightedId<T>(
  visibleOptions: readonly SelectionOptionData<T>[],
  highlightedId: string | null,
  resolvedSelectedId: string | null
): string | null {
  const navigable = navigableIds(visibleOptions)
  if (navigable.length === 0) return null
  if (highlightedId != null && navigable.includes(highlightedId)) return highlightedId
  if (resolvedSelectedId != null && navigable.includes(resolvedSelectedId)) return resolvedSelectedId
  return navigable[0]
}

export function idForSelectValue<T>(
  options: readonly SelectionOptionData<T>[],
  value: T | null,
  compare: (left: T, right: T) => boolean
): string | null {
  if (value == null) return null
  return options.find((option) => compare(option.value, value))?.id ?? null
}

function project<T>(stored: SelectStored<T>, options: readonly SelectionOptionData<T>[]): SelectState<T> {
  const visibleOptions = matchingOptions(options, stored.searchQuery)
  const resolvedSelectedId = resolveSelectedId(options, stored.selectedId)
  const highlightedId = resolveHighlightedId(visibleOptions, stored.highlightedId, resolvedSelectedId)
  return {
    value: stored.value,
    isOpen: stored.isOpen,
    searchQuery: stored.searchQuery,
    highlightedId,
    selectedId: stored.selectedId,
    visibleOptions,
    resolvedSelectedId,
  }
}

function storedFrom<T>(state: SelectState<T>): SelectStored<T> {
  return {
    value: state.value,
    isOpen: state.isOpen,
    searchQuery: state.searchQuery,
    highlightedId: state.highlightedId,
    selectedId: state.selectedId,
  }
}

function sameProjection<T>(state: SelectState<T>, next: SelectState<T>): boolean {
  return next.value === state.value
    && next.isOpen === state.isOpen
    && next.searchQuery === state.searchQuery
    && next.highlightedId === state.highlightedId
    && next.selectedId === state.selectedId
    && next.resolvedSelectedId === state.resolvedSelectedId
    && next.visibleOptions.length === state.visibleOptions.length
    && next.visibleOptions.every((option, index) => option === state.visibleOptions[index])
}

function publish<T>(state: SelectState<T>, stored: SelectStored<T>, options: readonly SelectionOptionData<T>[]): SelectState<T> {
  const next = project(stored, options)
  if (sameProjection(state, next)) return state
  return next
}

function highlightForOpen<T>(
  options: readonly SelectionOptionData<T>[],
  state: SelectState<T>,
  behavior: UseSelectFirstHighlightBehavior
): string | null {
  const navigable = navigableIds(matchingOptions(options, state.searchQuery))
  if (navigable.length === 0) return null
  if (state.selectedId == null) {
    return behavior === 'last' ? navigable[navigable.length - 1] : navigable[0]
  }
  if (navigable.includes(state.selectedId)) return state.selectedId
  return navigable[0]
}

function withOpen<T>(
  state: SelectState<T>,
  options: readonly SelectionOptionData<T>[],
  isOpen: boolean,
  behavior: UseSelectFirstHighlightBehavior = 'first'
): SelectState<T> {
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
  state: SelectState<T>,
  options: readonly SelectionOptionData<T>[],
  direction: 'next' | 'previous' | 'first' | 'last'
): SelectState<T> {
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

function isValueWrite<T>(event: SelectEvent<T>): boolean {
  return event.type === 'changeValue' || event.type === 'select' || event.type === 'clear'
}

export function selectStateTransition<T>(
  state: SelectState<T>,
  constraints: SelectConstraints<T>,
  event: SelectEvent<T>
): SelectState<T> {
  if (constraints.interactionMode === 'disabled') return state
  if (isValueWrite(event) && constraints.interactionMode !== 'editable') return state

  const options = constraints.options
  switch (event.type) {
  case 'changeValue':
    return publish(state, {
      ...storedFrom(state),
      value: event.value,
      selectedId: idForSelectValue(options, event.value, constraints.compare),
    }, options)
  case 'select': {
    const option = options.find((item) => item.id === event.id)
    if (!option || option.disabled) return state
    return publish(state, {
      ...storedFrom(state),
      value: option.value,
      selectedId: option.id,
      isOpen: false,
      searchQuery: '',
    }, options)
  }
  case 'clear':
    return publish(state, {
      ...storedFrom(state),
      value: null,
      selectedId: null,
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

export function projectSelectState<T>(
  stored: SelectStored<T>,
  options: readonly SelectionOptionData<T>[]
): SelectState<T> {
  return project(stored, options)
}
