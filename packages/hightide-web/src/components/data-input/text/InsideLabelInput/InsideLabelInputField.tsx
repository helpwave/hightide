import type { ComponentRef, Ref } from 'react'
import clsx from 'clsx'
import { TextInput, type TextInputElementProps } from '../TextInput'
import { useInsideLabelInputContext } from './InsideLabelInputContext'

export type InsideLabelInputFieldProps = {
  inputRef?: Ref<ComponentRef<typeof TextInput.Input>>,
  inputProps?: TextInputElementProps,
}

export function InsideLabelInputField({
  inputRef,
  inputProps,
}: InsideLabelInputFieldProps) {
  const { state, events, config, constraints } = useInsideLabelInputContext()

  return (
    <TextInput.StateManager
      value={state.value}
      onValueChange={events.changeValue}
      interactionMode={constraints.interactionMode}
      isInvalid={config.isInvalid}
      isRequired={config.isRequired}
      id={config.inputId}
    >
      <TextInput.Input
        {...inputProps}
        ref={inputRef}
        id={config.inputId}
        aria-labelledby={config.labelId}
        onFocus={(event) => {
          inputProps?.onFocus?.(event)
          events.focus()
        }}
        onBlur={(event) => {
          inputProps?.onBlur?.(event)
          events.blur()
          events.interactionEnd()
        }}
        className={clsx('h-14 px-4 pb-2 py-6.5', inputProps?.className)}
      />
    </TextInput.StateManager>
  )
}
