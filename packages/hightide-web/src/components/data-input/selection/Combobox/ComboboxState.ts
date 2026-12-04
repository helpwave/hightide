import { MultiSearchWithMapping } from '@helpwave/hightide-utils/utils'
import type { SelectionOptionData } from '../option'
import type { ComboboxController } from './ComboboxController'

export type ComboboxState<T> = ComboboxController<T>['state']
export type ComboboxConstraints<T> = ComboboxController<T>['constraints']

export type ComboboxEvent<T> =
  | { type: 'changeValue', value: T | null }
  | { type: 'select', id: string }
  | { type: 'clear' }
  | { type: 'setOpen', isOpen: boolean }
  | { type: 'toggleOpen' }
  | { type: 'setSearch', query: string }
  | { type: 'highlight', id: string }
  | { type: 'highlightFirst' }
  | { type: 'highlightLast' }
  | { type: 'highlightNext' }
  | { type: 'highlightPrevious' }

type ComboboxStored<T> = {
  value: T | null,
  isOpen: boolean,
  searchQuery: string,
  highlightedId: string | null,
}

type HighlightMove = 'next' | 'previous' | 'first' | 'last'

function searchedOptions<T>(
  options: readonly SelectionOptionData<T>[],
  searchQuery: string
): SelectionOptionData<T>[] {
  const query = searchQuery.trim().toLowerCase()
  if (!query) return [...options]
  return MultiSearchWithMapping(searchQuery, [...options], (option) => option.label ? [option.label] : [])
}

function allowsNewValue<T>(constraints: ComboboxConstraints<T>, searchQuery: string): boolean {
  return constraints.isAllowingNewValue
    && constraints.interactionMode === 'editable'
    && searchQuery.trim().length > 0
}

function enabledIds<T>(constraints: ComboboxConstraints<T>, searchQuery: string): string[] {
  const ids = searchedOptions(constraints.options, searchQuery)
    .filter((option) => !option.disabled)
    .map((option) => option.id)
  if (allowsNewValue(constraints, searchQuery) && !ids.includes(constraints.newValueId)) {
    ids.push(constraints.newValueId)
  }
  return ids
}

function visibleIds<T>(constraints: ComboboxConstraints<T>, searchQuery: string): string[] {
  const ids = searchedOptions(constraints.options, searchQuery).map((option) => option.id)
  if (allowsNewValue(constraints, searchQuery) && !ids.includes(constraints.newValueId)) {
    ids.push(constraints.newValueId)
  }
  return ids
}

function resolveHighlight(enabled: readonly string[], highlightedId: string | null): string | null {
  if (enabled.length === 0) return null
  if (highlightedId != null && enabled.includes(highlightedId)) return highlightedId
  return enabled[0] ?? null
}

function project<T>(stored: ComboboxStored<T>, constraints: ComboboxConstraints<T>): ComboboxState<T> {
  const enabled = enabledIds(constraints, stored.searchQuery)
  return {
    value: stored.value,
    isOpen: stored.isOpen,
    searchQuery: stored.searchQuery,
    highlightedId: resolveHighlight(enabled, stored.highlightedId),
    visibleOptionIds: visibleIds(constraints, stored.searchQuery),
  }
}

function storedFrom<T>(state: ComboboxState<T>): ComboboxStored<T> {
  return {
    value: state.value,
    isOpen: state.isOpen,
    searchQuery: state.searchQuery,
    highlightedId: state.highlightedId,
  }
}

function sameIds(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function sameProjection<T>(state: ComboboxState<T>, next: ComboboxState<T>): boolean {
  return next.value === state.value
    && next.isOpen === state.isOpen
    && next.searchQuery === state.searchQuery
    && next.highlightedId === state.highlightedId
    && sameIds(next.visibleOptionIds, state.visibleOptionIds)
}

function publish<T>(
  state: ComboboxState<T>,
  stored: ComboboxStored<T>,
  constraints: ComboboxConstraints<T>
): ComboboxState<T> {
  const next = project(stored, constraints)
  if (sameProjection(state, next)) return state
  return next
}

function moveHighlight<T>(
  state: ComboboxState<T>,
  constraints: ComboboxConstraints<T>,
  direction: HighlightMove
): ComboboxState<T> {
  const enabled = enabledIds(constraints, state.searchQuery)
  const current = resolveHighlight(enabled, state.highlightedId)
  if (enabled.length <= 1 || current == null) return state
  const index = enabled.indexOf(current)
  let highlightedId = current
  if (direction === 'first') highlightedId = enabled[0]
  else if (direction === 'last') highlightedId = enabled[enabled.length - 1]
  else if (direction === 'next') highlightedId = enabled[index < 0 ? 0 : (index + 1) % enabled.length]
  else highlightedId = enabled[index <= 0 ? enabled.length - 1 : (index - 1 + enabled.length) % enabled.length]
  return publish(state, { ...storedFrom(state), highlightedId }, constraints)
}

function isValueWrite<T>(event: ComboboxEvent<T>): boolean {
  return event.type === 'changeValue' || event.type === 'select' || event.type === 'clear'
}

export function comboboxStateTransition<T>(
  state: ComboboxState<T>,
  constraints: ComboboxConstraints<T>,
  event: ComboboxEvent<T>
): ComboboxState<T> {
  if (constraints.interactionMode === 'disabled') return state
  if (isValueWrite(event) && constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return publish(state, { ...storedFrom(state), value: event.value }, constraints)
  case 'select': {
    const option = constraints.options.find((item) => item.id === event.id)
    if (!option || option.disabled) return state
    return publish(state, {
      ...storedFrom(state),
      value: option.value,
      isOpen: false,
      searchQuery: option.label,
    }, constraints)
  }
  case 'clear':
    return publish(state, {
      ...storedFrom(state),
      value: null,
      isOpen: false,
      searchQuery: '',
    }, constraints)
  case 'setOpen':
    return publish(state, { ...storedFrom(state), isOpen: event.isOpen }, constraints)
  case 'toggleOpen':
    return publish(state, { ...storedFrom(state), isOpen: !state.isOpen }, constraints)
  case 'setSearch': {
    let value = state.value
    if (constraints.interactionMode === 'editable') {
      const match = constraints.options.find((option) => !option.disabled && option.label === event.query)
      if (match) {
        if (!Object.is(state.value, match.value)) value = match.value
      } else if (state.value !== null) {
        value = null
      }
    }
    return publish(state, {
      ...storedFrom(state),
      value,
      isOpen: true,
      searchQuery: event.query,
    }, constraints)
  }
  case 'highlight':
    if (!enabledIds(constraints, state.searchQuery).includes(event.id)) return state
    return publish(state, { ...storedFrom(state), highlightedId: event.id }, constraints)
  case 'highlightFirst':
    return moveHighlight(state, constraints, 'first')
  case 'highlightLast':
    return moveHighlight(state, constraints, 'last')
  case 'highlightNext':
    return moveHighlight(state, constraints, 'next')
  case 'highlightPrevious':
    return moveHighlight(state, constraints, 'previous')
  }
}

export function projectComboboxState<T>(
  stored: ComboboxStored<T>,
  constraints: ComboboxConstraints<T>
): ComboboxState<T> {
  return project(stored, constraints)
}
