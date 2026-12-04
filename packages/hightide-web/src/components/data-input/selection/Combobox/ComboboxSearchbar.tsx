import type { ForwardedRef, InputHTMLAttributes, KeyboardEvent } from 'react'
import { forwardRef, useEffect } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { IconButton } from '../../../interaction/IconButton'
import { TextInput } from '../../text/TextInput'
import { useComboboxController } from './ComboboxContext'
import { useSelectionListKeyDown } from '../useSelectionListKeyDown'

export type ComboboxSearchbarProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value'>

export const ComboboxSearchbar = forwardRef<HTMLInputElement, ComboboxSearchbarProps>(
  function ComboboxSearchbar(props, ref: ForwardedRef<HTMLInputElement>) {
    const translation = useHightideTranslation()
    const { state, events, config, constraints } = useComboboxController()
    const { setTriggerId } = config
    const {
      id,
      disabled,
      readOnly,
      required,
      onKeyDown,
      onFocus,
      placeholder,
      className,
      ...inputProps
    } = props

    useEffect(() => {
      if (id) setTriggerId(id)
    }, [id, setTriggerId])

    const keyHandler = useSelectionListKeyDown({
      isSearchVisible: true,
      highlightedId: state.highlightedId,
      highlightNext: events.highlightNext,
      highlightPrevious: events.highlightPrevious,
      highlightFirst: events.highlightFirst,
      highlightLast: events.highlightLast,
      onConfirm: events.select,
      confirmOnSpace: false,
    })

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event)
      if (event.key === 'Escape') {
        events.setIsOpen(false)
        event.preventDefault()
        return
      }
      keyHandler(event)
    }

    const isDisabled = disabled ?? constraints.interactionMode === 'disabled'
    const isReadOnly = readOnly ?? false
    const canEdit = !isDisabled && !isReadOnly && constraints.interactionMode === 'editable'
    const showClear = config.hasClearIcon && canEdit && (state.searchQuery.length > 0 || state.value !== null)
    const interactionMode = isDisabled ? 'disabled' : isReadOnly ? 'readonly' : 'editable'

    return (
      <div className="combobox-control">
        <TextInput
          id={config.ids.trigger}
          inputRef={ReactUtils.assingRefsBuilder([config.searchbarRef, ref])}
          value={state.searchQuery}
          onValueChange={events.setSearchQuery}
          interactionMode={interactionMode}
          isInvalid={config.isInvalid}
          isRequired={required ?? config.isRequired}
          inputProps={{
            ...inputProps,
            'id': config.ids.trigger,
            'onKeyDown': handleKeyDown,
            'onFocus': (event) => {
              onFocus?.(event)
              if (!isDisabled) events.setIsOpen(true)
            },
            'placeholder': placeholder ?? translation('search'),
            'role': 'combobox',
            'aria-expanded': config.isInline || state.isOpen,
            'aria-controls': config.ids.listbox,
            'aria-activedescendant': state.highlightedId
              ? config.ids.listbox + '-' + state.highlightedId
              : undefined,
            'aria-autocomplete': 'list',
            'className': clsx('combobox-input', className),
          }}
        />
        {showClear && (
          <IconButton
            className="combobox-clear"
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
  }
)
