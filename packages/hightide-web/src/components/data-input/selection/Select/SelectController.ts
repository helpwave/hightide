import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { SelectionOptionData } from '../option'
import type { UseSelectFirstHighlightBehavior } from './SelectState'

export type SelectIconAppearance = 'left' | 'right' | 'none'

export interface SelectIds {
  trigger: string,
  content: string,
  listbox: string,
  searchInput: string,
}

export interface SelectController<T> extends InputController<T | null, {
  changeValue: (value: T | null) => void,
  select: (id: string) => void,
  clear: () => void,
  setIsOpen: (isOpen: boolean, behavior?: UseSelectFirstHighlightBehavior) => void,
  toggleIsOpen: (behavior?: UseSelectFirstHighlightBehavior) => void,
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
  state: InputController<T | null>['state'] & {
    isOpen: boolean,
    searchQuery: string,
    highlightedId: string | null,
    selectedId: string | null,
    visibleOptions: readonly SelectionOptionData<T>[],
    resolvedSelectedId: string | null,
  },
  constraints: InputController<T | null>['constraints'] & {
    options: readonly SelectionOptionData<T>[],
    compare: (left: T, right: T) => boolean,
  },
  config: InputController<T | null>['config'] & {
    inputId: string,
    iconAppearance: SelectIconAppearance,
    hasClearIcon: boolean,
    hasSearch: boolean,
    searchableThreshold: number,
    ids: SelectIds,
    optionRefs: Record<string, RefObject<HTMLLIElement | null>>,
    optionById: Readonly<Record<string, SelectionOptionData<T>>>,
    triggerRef: RefObject<HTMLElement | null>,
    registerTrigger: (element: RefObject<HTMLElement | null>) => () => void,
  },
}
