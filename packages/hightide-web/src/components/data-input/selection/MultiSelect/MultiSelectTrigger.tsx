import clsx from 'clsx'
import { X } from 'lucide-react'
import type React from 'react'
import type { ComponentPropsWithoutRef, ForwardedRef, ReactNode } from 'react'
import { forwardRef } from 'react'
import { useMultiSelectController } from './MultiSelectContext'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ExpansionIcon } from '../../../visualization/ExpansionIcon'
import { IconButton } from '../../../interaction/IconButton'

export interface MultiSelectTriggerProps<T = string>
  extends ComponentPropsWithoutRef<'div'> {
  placeholder?: ReactNode,
  disabled?: boolean,
  selectedDisplay?: (values: T[]) => ReactNode,
  hideExpansionIcon?: boolean,
}

type MultiSelectTriggerComponent = <T = string>(
  props: MultiSelectTriggerProps<T> & {
    ref?: React.ForwardedRef<HTMLDivElement>,
  }
) => React.ReactElement

const MultiSelectTriggerImpl = forwardRef<
  HTMLDivElement,
  MultiSelectTriggerProps<unknown>
>(function MultiSelectTrigger<T>(
  {
    placeholder,
    disabled: disabledOverride,
    selectedDisplay,
    hideExpansionIcon = false,
    ...props
  }: MultiSelectTriggerProps<T>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useMultiSelectController<T>()
  const disabled = !!disabledOverride || constraints.interactionMode === 'disabled'
  const readOnly = constraints.interactionMode === 'readonly'
  const invalid = config.isInvalid
  const hasValue = state.value.length > 0
  const canOpen = !disabled
  const canEdit = constraints.interactionMode === 'editable' && !disabledOverride
  const showClear = config.hasClearIcon && hasValue && canEdit
  const selectedOptions = state.selectedIds
    .map((optionId) => config.optionById[optionId])
    .filter((option) => option != null)

  return (
    <div
      ref={(element) => {
        config.triggerRef.current = element
      }}
      className="multi-select-control"
    >
      <div
        {...props}
        ref={ref}
        id={config.ids.trigger}
        onClick={(event) => {
          if (!canOpen) return
          props.onClick?.(event)
          events.toggleIsOpen()
        }}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (!canOpen) return
          switch (event.key) {
          case 'Enter':
          case ' ':
            events.toggleIsOpen()
            event.preventDefault()
            break
          case 'ArrowDown':
            events.setIsOpen(true, 'first')
            event.preventDefault()
            break
          case 'ArrowUp':
            events.setIsOpen(true, 'last')
            event.preventDefault()
            break
          }
        }}
        className={clsx('multi-select-button input-element', props.className)}
        data-value={hasValue ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
        data-invalid={invalid ? '' : undefined}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-invalid={invalid}
        aria-disabled={disabled}
        aria-readonly={readOnly}
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-controls={state.isOpen ? config.ids.content : undefined}
      >
        {hasValue
          ? selectedDisplay?.([...state.value]) ?? (
            <div className="flex flex-wrap gap-x-1 gap-y-2">
              {selectedOptions.map((opt, index) => (
                <span key={opt.id}>
                  {opt.visual?.content ?? opt.label}
                  {index < selectedOptions.length - 1 && <span>,</span>}
                </span>
              ))}
            </div>
          )
          : placeholder ?? translation('clickToSelect')}
        {!hideExpansionIcon && <ExpansionIcon isExpanded={state.isOpen} size="md" />}
      </div>
      {showClear && (
        <IconButton
          className="multi-select-clear"
          tooltip={translation('clearValue')}
          variant="foreground"
          color="neutral"
          size="sm"
          icon={X}
          onMouseDown={(event) => {
            event.preventDefault()
          }}
          onClick={(event) => {
            event.stopPropagation()
            events.clear()
          }}
        />
      )}
    </div>
  )
})

export const MultiSelectTrigger =
  MultiSelectTriggerImpl as MultiSelectTriggerComponent
