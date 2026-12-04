import type { ComponentRef, Ref } from 'react'
import clsx from 'clsx'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { TextInput, type TextInputElementProps } from '../TextInput'
import { useSearchBarContext } from './SearchBarContext'

export type SearchBarFieldProps = {
  inputRef?: Ref<ComponentRef<typeof TextInput.Input>>,
  inputProps?: TextInputElementProps,
}

export function SearchBarField({ inputRef, inputProps }: SearchBarFieldProps) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useSearchBarContext()

  return (
    <TextInput
      value={state.value}
      isInvalid={config.isInvalid}
      interactionMode={constraints.interactionMode}
      isRequired={config.isRequired}
      id={config.inputId}
      onValueChange={(next) => events.changeValue(next)}
      inputRef={inputRef}
      inputProps={{
        ...inputProps,
        placeholder: inputProps?.placeholder ?? translation('search'),
        onBlur: (event) => {
          inputProps?.onBlur?.(event)
          events.search(state.value)
          events.interactionEnd()
        },
        className: clsx('search-bar-input', inputProps?.className),
      }}
    />
  )
}
