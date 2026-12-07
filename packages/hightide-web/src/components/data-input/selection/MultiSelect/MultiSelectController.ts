import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { SelectionOptionData } from '../option'
import type { UseMultiSelectFirstHighlightBehavior } from './MultiSelectState'

export type MultiSelectIconAppearance = 'left' | 'right' | 'none'

export interface MultiSelectIds {
  trigger: string,
  content: string,
  listbox: string,
  searchInput: string,
}

export interface MultiSelectController<T> extends InputController<readonly T[], {
  changeValue: (value: readonly T[]) => void,
  toggle: (id: string, selected?: boolean) => void,
  clear: () => void,
  setIsOpen: (isOpen: boolean, behavior?: UseMultiSelectFirstHighlightBehavior) => void,
  toggleIsOpen: (behavior?: UseMultiSelectFirstHighlightBehavior) => void,
  setSearchQuery: (query: string) => void,
  highlight: (id: string) => void,
  highlightFirst: () => void,
  highlightLast: () => void,
  highlightNext: () => void,
  highlightPrevious: () => void,
  typeahead: (key: string) => void,
  interactionEnd: () => void,
  close: () => void,
}> {
  state: InputController<readonly T[]>['state'] & {
    isOpen: boolean,
    searchQuery: string,
    highlightedId: string | null,
    selectedIds: readonly string[],
    visibleOptions: readonly SelectionOptionData<T>[],
  },
  constraints: InputController<readonly T[]>['constraints'] & {
    options: readonly SelectionOptionData<T>[],
    compare: (left: T, right: T) => boolean,
  },
  config: InputController<readonly T[]>['config'] & {
    inputId: string,
    iconAppearance: MultiSelectIconAppearance,
    hasClearIcon: boolean,
    hasSearch: boolean,
    searchableThreshold: number,
    ids: MultiSelectIds,
    optionRefs: Record<string, RefObject<HTMLLIElement | null>>,
    optionById: Readonly<Record<string, SelectionOptionData<T>>>,
    triggerRef: RefObject<HTMLElement | null>,
  },
}
