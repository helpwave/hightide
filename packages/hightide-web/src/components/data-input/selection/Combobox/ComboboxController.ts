import type { Dispatch, RefObject, SetStateAction } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { SelectionOptionData } from '../option'

export interface ComboboxIds {
  trigger: string,
  listbox: string,
  popup: string,
}

export interface ComboboxController<T> extends InputController<T | null, {
  changeValue: (value: T | null) => void,
  select: (id: string) => void,
  addNewValue: () => void,
  clear: () => void,
  setIsOpen: (isOpen: boolean) => void,
  toggleIsOpen: () => void,
  setSearchQuery: (query: string) => void,
  highlight: (id: string) => void,
  highlightFirst: () => void,
  highlightLast: () => void,
  highlightNext: () => void,
  highlightPrevious: () => void,
  interactionEnd: () => void,
  itemClick: (value: T) => void,
  newValueAdded: (value: string) => void,
}> {
  state: InputController<T | null>['state'] & {
    isOpen: boolean,
    searchQuery: string,
    highlightedId: string | null,
    visibleOptionIds: readonly string[],
  },
  constraints: InputController<T | null>['constraints'] & {
    options: readonly SelectionOptionData<T>[],
    isAllowingNewValue: boolean,
    newValueId: string,
  },
  config: InputController<T | null>['config'] & {
    inputId: string,
    isInline: boolean,
    hasClearIcon: boolean,
    ids: ComboboxIds,
    setTriggerId: Dispatch<SetStateAction<string>>,
    optionRefs: Record<string, RefObject<HTMLLIElement | null>>,
    optionById: Readonly<Record<string, SelectionOptionData<T>>>,
    listRef: RefObject<HTMLUListElement | null>,
    searchbarRef: RefObject<HTMLInputElement | null>,
  },
}
