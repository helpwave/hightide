import type { ForwardedRef, HTMLAttributes, ReactNode } from 'react'
import { forwardRef } from 'react'
import { useMultiSelectController } from './MultiSelectContext'
import { IconButton } from '../../../interaction/IconButton'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { XIcon, Plus } from 'lucide-react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import clsx from 'clsx'
import { ColoringUtils } from '../../../interaction'

export type MultiSelectChipDisplayTriggerProps = HTMLAttributes<HTMLDivElement> & {
  disabled?: boolean,
  placeholder?: ReactNode,
}

export const MultiSelectChipDisplayTrigger = forwardRef<
  HTMLDivElement,
  MultiSelectChipDisplayTriggerProps
>(function MultiSelectChipDisplayTrigger(props, ref: ForwardedRef<HTMLDivElement>) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useMultiSelectController<unknown>()
  const disabled = !!props?.disabled || constraints.interactionMode === 'disabled'
  const readOnly = constraints.interactionMode === 'readonly'
  const invalid = config.isInvalid
  const canOpen = !disabled
  const canEdit = constraints.interactionMode === 'editable' && !props?.disabled
  const selectedOptions = state.selectedIds
    .map((optionId) => config.optionById[optionId])
    .filter((option) => option != null)

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([
        ref,
        (element) => {
          config.triggerRef.current = element
        },
      ])}
      id={config.ids.trigger}
      className={clsx('multi-select-chip-display-container input-element', props.className)}
      data-value={state.value.length > 0 ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      data-invalid={invalid ? '' : undefined}
      aria-invalid={invalid}
      aria-disabled={disabled}
      aria-readonly={readOnly}
    >
      <div
        onClick={() => {
          if (!canOpen) return
          events.toggleIsOpen()
        }}
        className="multi-select-chip-display-button"
      />
      {selectedOptions.map((opt) => (
        <div key={opt.id} {...ColoringUtils.build({ color: 'neutral' })} className="multi-select-chip-display-chip">
          {opt.visual?.content ?? opt.label}
          <IconButton
            tooltip={translation('remove')}
            disabled={!canEdit}
            onClick={() => {
              events.toggle(opt.id, false)
            }}
            size="sm"
            color="negative"
            variant="foreground"
            className="multi-select-chip-display-chip-icon-button"
            icon={XIcon}
          />
        </div>
      ))}
      <IconButton
        disabled={!canOpen}
        onClick={() => {
          if (!canOpen) return
          events.toggleIsOpen()
        }}
        onKeyDown={(event) => {
          if (!canOpen) return
          switch (event.key) {
          case 'ArrowDown':
            events.setIsOpen(true, 'first')
            break
          case 'ArrowUp':
            events.setIsOpen(true, 'last')
          }
        }}
        tooltip={translation('changeSelection')}
        size="sm"
        color="neutral"
        aria-invalid={invalid}
        aria-disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-controls={
          state.isOpen ? config.ids.content : undefined
        }
        className="multi-select-chip-display-add-button"
        icon={Plus}
      />
    </div>
  )
})
