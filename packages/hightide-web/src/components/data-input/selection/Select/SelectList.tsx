import clsx from 'clsx'
import { CheckIcon } from 'lucide-react'
import type { ForwardedRef, HTMLAttributes, ReactElement, ReactNode } from 'react'
import { forwardRef, useRef } from 'react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { Icon } from '../../../visualization/Icon'
import { ColoringUtils } from '../../../../utils/coloring'
import { Visibility } from '../../../layout/Visibility'
import type { SelectionListElementProps } from '../option'
import { useSelectionListKeyDown } from '../useSelectionListKeyDown'
import { useSelectController } from './SelectContext'

export type SelectListElementProps<T> = SelectionListElementProps<T>

export type SelectListProps<T = string> = HTMLAttributes<HTMLUListElement> & {
  listElement?: (props: SelectListElementProps<T>) => ReactNode,
  statusProps?: HTMLAttributes<HTMLLIElement>,
}

function DefaultSelectListElement<T>({
  option,
  optionRef,
  isSelected,
  isHighlighted,
  isVisible,
}: SelectListElementProps<T>) {
  const { state, events, config } = useSelectController<T>()
  const disabled = Boolean(option.disabled)
  const iconAppearance = config.iconAppearance
  const domId = config.ids.listbox + '-' + option.id

  return (
    <li
      ref={optionRef}
      id={domId}
      hidden={!isVisible}
      role="option"
      aria-disabled={disabled}
      aria-selected={isSelected}
      aria-hidden={!isVisible}
      className={clsx('select-list-option', option.visual?.className)}
      style={option.visual?.style}
      {...ColoringUtils.build({
        color: 'surface-inverse',
        mode: 'interactive',
        coloringStyle: 'foreground',
      })}
      data-highlighted={isHighlighted ? '' : undefined}
      data-selected={isSelected ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-visible={isVisible ? '' : undefined}
      onClick={() => {
        if (!disabled) events.select(option.id)
      }}
      onMouseEnter={() => {
        if (!disabled) events.highlight(option.id)
      }}
    >
      {iconAppearance === 'left' && state.resolvedSelectedId !== null && (
        <Icon
          icon={CheckIcon}
          size="xs"
          className={clsx({ 'opacity-0': !isSelected || disabled })}
          aria-hidden={true}
        />
      )}
      {option.visual?.content ?? option.label}
      {iconAppearance === 'right' && state.resolvedSelectedId !== null && (
        <Icon
          icon={CheckIcon}
          size="xs"
          className={clsx({ 'opacity-0': !isSelected || disabled })}
          aria-hidden={true}
        />
      )}
    </li>
  )
}

type SelectListComponent = <T = string>(
  props: SelectListProps<T> & {
    ref?: ForwardedRef<HTMLUListElement>,
  }
) => ReactElement

const SelectListImpl = forwardRef<HTMLUListElement, SelectListProps<unknown>>(function SelectList<T>({
  listElement,
  statusProps,
  ...props
}: SelectListProps<T>, ref: ForwardedRef<HTMLUListElement>) {
  const translation = useHightideTranslation()
  const innerRef = useRef<HTMLUListElement>(null)
  const { state, events, config, constraints } = useSelectController<T>()
  const showSearch = config.hasSearch
  const listboxAriaLabel = showSearch ? translation('searchResults') : undefined
  const keyHandler = useSelectionListKeyDown({
    isSearchVisible: showSearch,
    highlightedId: state.highlightedId,
    highlightNext: events.highlightNext,
    highlightPrevious: events.highlightPrevious,
    highlightFirst: events.highlightFirst,
    highlightLast: events.highlightLast,
    onConfirm: events.select,
    onTypeahead: events.typeahead,
    confirmOnSpace: true,
  })
  const Row = listElement ?? DefaultSelectListElement
  const visibleIds = new Set(state.visibleOptions.map((option) => option.id))

  return (
    <ul
      {...props}
      ref={ReactUtils.assingRefsBuilder([innerRef, ref])}
      id={config.ids.listbox}
      onKeyDown={showSearch ? props.onKeyDown : (event) => {
        props.onKeyDown?.(event)
        keyHandler(event)
      }}
      role="listbox"
      aria-multiselectable={false}
      aria-orientation="vertical"
      aria-label={listboxAriaLabel}
      tabIndex={showSearch ? undefined : 0}
      className={clsx('select-list p-1.5 overflow-auto', props.className)}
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
            isSelected={state.resolvedSelectedId === option.id}
            isHighlighted={state.highlightedId === option.id}
            isVisible={isVisible}
          />
        )
      })}
      <Visibility isVisible={showSearch}>
        <li
          {...statusProps}
          role="option"
          aria-selected={false}
          aria-disabled={true}
          aria-live="polite"
          aria-atomic={true}
          className={clsx('select-list-status', { 'sr-only': state.visibleOptions.length > 0 }, statusProps?.className)}
        >
          {translation('nResultsFound', { count: state.visibleOptions.length })}
        </li>
      </Visibility>
    </ul>
  )
})

export const SelectList = SelectListImpl as SelectListComponent
