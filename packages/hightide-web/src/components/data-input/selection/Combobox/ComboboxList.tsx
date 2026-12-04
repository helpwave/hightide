import type { ForwardedRef, HTMLAttributes, ReactElement, ReactNode } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import { Plus } from 'lucide-react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { Icon } from '../../../visualization/Icon'
import { useSelectionListKeyDown } from '../useSelectionListKeyDown'
import { useComboboxController } from './ComboboxContext'
import { ComboboxListItemElement, type ComboboxListElementProps } from './ComboboxListItemElement'

export type { ComboboxListElementProps } from './ComboboxListItemElement'

export type ComboboxListProps<T = string> = HTMLAttributes<HTMLUListElement> & {
  listElement?: (props: ComboboxListElementProps<T>) => ReactNode,
  statusProps?: HTMLAttributes<HTMLLIElement>,
}

type ComboboxListComponent = <T = string>(
  props: ComboboxListProps<T> & {
    ref?: ForwardedRef<HTMLUListElement>,
  }
) => ReactElement

const ComboboxListImpl = forwardRef<HTMLUListElement, ComboboxListProps<unknown>>(function ComboboxList<T>({
  listElement,
  statusProps,
  ...props
}: ComboboxListProps<T>, ref: ForwardedRef<HTMLUListElement>) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useComboboxController<T>()

  const { newValueId, isAllowingNewValue } = constraints
  const newValue = state.searchQuery.trim()
  const showNewValue = isAllowingNewValue && state.visibleOptionIds.includes(newValueId) && newValue.length > 0
  const isNewValueHighlighted = state.highlightedId === newValueId
  const count = state.visibleOptionIds.filter((optionId) => optionId !== newValueId).length
  const keyHandler = useSelectionListKeyDown({
    isSearchVisible: false,
    highlightedId: state.highlightedId,
    highlightNext: events.highlightNext,
    highlightPrevious: events.highlightPrevious,
    highlightFirst: events.highlightFirst,
    highlightLast: events.highlightLast,
    onConfirm: events.select,
    confirmOnSpace: true,
  })
  const Row = listElement ?? ComboboxListItemElement
  const visibleIds = new Set(state.visibleOptionIds)
  const newValueRef = config.optionRefs[newValueId]

  return (
    <ul
      {...props}
      ref={ReactUtils.assingRefsBuilder([config.listRef, ref])}
      id={config.ids.listbox}
      role="listbox"
      aria-label={translation('filterOptions')}
      tabIndex={-1}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        keyHandler(event)
      }}
      className={clsx('combobox-list', props.className)}
    >
      {constraints.options.map((option) => {
        const isVisible = visibleIds.has(option.id)
        if (!isVisible) return null
        const optionRef = config.optionRefs[option.id]
        if (!optionRef) return null
        return (
          <Row
            key={option.id}
            option={option}
            optionRef={optionRef}
            isSelected={state.value !== null && option.value === state.value}
            isHighlighted={state.highlightedId === option.id}
            isVisible={isVisible}
          />
        )
      })}
      {showNewValue && newValueRef && (
        <li
          ref={newValueRef}
          id={config.ids.listbox + '-' + newValueId}
          role="option"
          aria-selected={isNewValueHighlighted}
          data-highlighted={isNewValueHighlighted ? '' : undefined}
          className="combobox-option combobox-new-value"
          onMouseEnter={() => events.highlight(newValueId)}
          onClick={() => events.addNewValue()}
        >
          <Icon icon={Plus} size="sm" aria-hidden={true} />
          <span>{`Add "${newValue}"`}</span>
        </li>
      )}
      <li
        {...statusProps}
        role="option"
        aria-selected={false}
        aria-disabled={true}
        aria-live="polite"
        aria-atomic={true}
        className={clsx('combobox-list-status', { 'sr-only': count > 0 }, statusProps?.className)}
      >
        {translation('nResultsFound', { count })}
      </li>
    </ul>
  )
})

export const ComboboxList = ComboboxListImpl as ComboboxListComponent
