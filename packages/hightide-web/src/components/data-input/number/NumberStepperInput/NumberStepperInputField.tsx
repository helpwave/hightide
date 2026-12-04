import type { ComponentRef, Ref } from 'react'
import clsx from 'clsx'
import { NumberInput, type NumberInputInputProps, type NumberInputProps } from '../NumberInput'
import { useNumberStepperInputContext } from './NumberStepperInputContext'

export type NumberStepperInputFieldProps = Omit<NumberInputProps, 'value' | 'onValueChange' | 'onInteractionEnd' | 'inputRef' | 'inputProps'> & {
  inputRef?: Ref<ComponentRef<typeof NumberInput.Input>>,
  inputProps?: NumberInputInputProps,
}

export function NumberStepperInputField({
  inputRef,
  inputProps,
  ...props
}: NumberStepperInputFieldProps) {
  const { state, events, config, constraints } = useNumberStepperInputContext()

  return (
    <NumberInput
      {...props}
      value={state.value}
      isInvalid={config.isInvalid}
      interactionMode={constraints.interactionMode}
      isRequired={config.isRequired}
      id={config.inputId}
      onValueChange={(next) => events.changeValue(next)}
      onInteractionEnd={() => {
        events.interactionEnd()
      }}
      inputRef={inputRef}
      inputProps={{
        ...inputProps,
        onKeyDown: (event) => {
          inputProps?.onKeyDown?.(event)
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            events.startScroll('keyboard', 1)
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            events.startScroll('keyboard', -1)
          }
        },
        onKeyUp: (event) => {
          inputProps?.onKeyUp?.(event)
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            events.stopScroll('keyboard', 1)
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            events.stopScroll('keyboard', -1)
          }
        },
        className: clsx('number-stepper-input-field', inputProps?.className),
      }}
    />
  )
}
