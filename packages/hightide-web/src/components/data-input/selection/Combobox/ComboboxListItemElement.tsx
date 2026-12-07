import clsx from 'clsx'
import type { SelectionListElementProps } from '../option'
import { ColoringUtils } from '../../../interaction'
import { useComboboxController } from './ComboboxContext'

export type ComboboxListElementProps<T> = SelectionListElementProps<T>

export function ComboboxListItemElement<T>({
  option,
  optionRef,
  isHighlighted,
  isVisible,
}: ComboboxListElementProps<T>) {
  const { events, config, constraints } = useComboboxController<T>()
  const disabled = Boolean(option.disabled) || constraints.interactionMode === 'disabled'
  const interactable = constraints.interactionMode === 'editable' && !disabled
  const domId = config.ids.listbox + '-' + option.id

  return (
    <li
      ref={optionRef}
      id={domId}
      hidden={!isVisible}
      role="option"
      aria-selected={isHighlighted}
      aria-disabled={disabled}
      aria-hidden={!isVisible}
      data-highlighted={isHighlighted ? '' : undefined}
      data-visible={isVisible ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      {...ColoringUtils.build({ color: 'surface-inverse', coloringStyle: 'foreground', mode: 'interactive' })}
      className={clsx('combobox-option', option.visual?.className)}
      style={option.visual?.style}
      onClick={() => {
        if (interactable) events.select(option.id)
      }}
    >
      {option.visual?.content ?? option.label}
    </li>
  )
}
