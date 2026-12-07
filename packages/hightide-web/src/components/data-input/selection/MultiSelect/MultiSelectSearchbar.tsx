import type { ForwardedRef } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { TextInput, type TextInputProps } from '../../text/TextInput'
import { useMultiSelectController } from './MultiSelectContext'
import { useSelectionListKeyDown } from '../useSelectionListKeyDown'

export type MultiSelectSearchbarProps = Omit<TextInputProps, 'value' | 'onValueChange'>

export const MultiSelectSearchbar = forwardRef<HTMLInputElement, MultiSelectSearchbarProps>(function MultiSelectSearchbar(
  props,
  ref: ForwardedRef<HTMLInputElement>
) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useMultiSelectController()
  const showSearch = config.hasSearch
  const keyHandler = useSelectionListKeyDown({
    isSearchVisible: showSearch,
    highlightedId: state.highlightedId,
    highlightNext: events.highlightNext,
    highlightPrevious: events.highlightPrevious,
    highlightFirst: events.highlightFirst,
    highlightLast: events.highlightLast,
    onConfirm: events.toggle,
    onTypeahead: events.typeahead,
    confirmOnSpace: true,
  })

  if (!showSearch) return null

  const searchMode = props.interactionMode
    ?? (constraints.interactionMode === 'disabled' ? 'disabled' : 'editable')

  return (
    <TextInput
      value={state.searchQuery}
      onValueChange={events.setSearchQuery}
      interactionMode={searchMode}
      isInvalid={props.isInvalid}
      isRequired={props.isRequired}
      initialValue={props.initialValue}
      state={props.state}
      onEvent={props.onEvent}
      onInteractionEnd={props.onInteractionEnd}
      id={props.id}
      inputRef={ReactUtils.assingRefsBuilder([ref, props.inputRef])}
      inputProps={{
        ...props.inputProps,
        'id': config.ids.searchInput,
        'onKeyDown': (event) => {
          props.inputProps?.onKeyDown?.(event)
          keyHandler(event)
        },
        'placeholder': props.inputProps?.placeholder ?? translation('filterOptions'),
        'role': 'combobox',
        'aria-autocomplete': 'list',
        'aria-expanded': state.isOpen,
        'aria-controls': config.ids.listbox,
        'aria-activedescendant': state.highlightedId
          ? config.ids.listbox + '-' + state.highlightedId
          : undefined,
        'aria-label': props.inputProps?.['aria-label'] ?? translation('filterOptions'),
        'className': clsx('mx-2 mt-2 shrink-0', props.inputProps?.className),
      }}
    />
  )
})
