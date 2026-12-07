import type { InputHTMLAttributes } from 'react'
import { forwardRef, useRef } from 'react'
import type { UseDelayOptionsResolved } from '@helpwave/hightide-utils/hooks'
import { useDelay } from '@helpwave/hightide-utils/hooks'
import { useFocusManagement } from '../../../hooks/focus/useFocusManagement'
import type { FormFieldInteractionStates } from '../../form/FieldLayout'
import type { FormFieldDataHandling } from '../../form/FormField'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { TextInput } from '../../data-input/text/TextInput'

export type EditCompleteOptionsResolved = {
  onBlur: boolean,
  afterDelay: boolean,
  allowEnterComplete?: boolean,
} & Omit<UseDelayOptionsResolved, 'disabled'>

export type EditCompleteOptions = Partial<EditCompleteOptionsResolved>

const defaultEditCompleteOptions: EditCompleteOptionsResolved = {
  allowEnterComplete: false,
  onBlur: true,
  afterDelay: false,
  delay: 2500
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value'>
  & Partial<FormFieldDataHandling<string>>
  & Partial<FormFieldInteractionStates>
  & {
    'editCompleteOptions'?: EditCompleteOptions,
    'initialValue'?: string,
    'data-name'?: string,
  }

/**
 * @deprecated Use TextInput instead.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({
  value: controlledValue,
  initialValue,
  invalid = false,
  required = false,
  disabled = false,
  readOnly = false,
  onValueChange,
  onEditComplete,
  editCompleteOptions,
  id,
  onBlur,
  onChange,
  onKeyDown,
  ...props
}, forwardedRef) {
  const {
    onBlur: allowEditCompleteOnBlur,
    afterDelay,
    delay,
    allowEnterComplete
  } = { ...defaultEditCompleteOptions, ...editCompleteOptions }

  const {
    restartTimer,
    clearTimer
  } = useDelay({ delay, disabled: !afterDelay || disabled || readOnly })

  const innerRef = useRef<HTMLInputElement>(null)
  const { focusNext } = useFocusManagement()
  const interactionMode = disabled ? 'disabled' : readOnly ? 'readonly' : 'editable'

  return (
    <TextInput
      value={controlledValue}
      initialValue={initialValue}
      onValueChange={onValueChange}
      interactionMode={interactionMode}
      isInvalid={invalid}
      isRequired={!!required}
      id={id}
      inputRef={ReactUtils.assingRefsBuilder([innerRef, forwardedRef])}
      inputProps={{
        ...props,
        onKeyDown: (event) => {
          onKeyDown?.(event)
          if (!allowEnterComplete) {
            return
          }
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            innerRef.current?.blur()
            onEditComplete?.(event.currentTarget.value)
            focusNext()
          }
        },
        onBlur: (event) => {
          onBlur?.(event)
          if (allowEditCompleteOnBlur) {
            onEditComplete?.(event.currentTarget.value)
            clearTimer()
          }
        },
        onChange: (event) => {
          onChange?.(event)
          const nextValue = event.currentTarget.value
          restartTimer(() => {
            innerRef.current?.blur()
            onEditComplete?.(nextValue)
          })
        },
        'data-name': props['data-name'] ?? 'input',
      }}
    />
  )
})
