import clsx from 'clsx'
import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { useColorInputContext } from './ColorInputContext'

export type ColorInputFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'type' | 'maxLength'>

export const ColorInputField = forwardRef<HTMLInputElement, ColorInputFieldProps>(function ColorInputField(
  props,
  forwardedRef
) {
  const { state, events, config, constraints } = useColorInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const shown = constraints.hasAlpha ? state.text : state.text.slice(0, 7)

  return (
    <input
      {...props}
      ref={forwardedRef}
      type="text"
      inputMode="text"
      autoCapitalize={config.isCapitalized ? 'characters' : 'off'}
      autoCorrect="off"
      spellCheck={false}
      maxLength={constraints.hasAlpha ? 9 : 7}
      value={shown}
      id={config.inputId ?? props.id}
      disabled={isDisabled}
      readOnly={isReadOnly}
      required={config.isRequired}
      onFocus={(event) => {
        props.onFocus?.(event)
        events.focus()
      }}
      onBlur={(event) => {
        props.onBlur?.(event)
        events.blur()
        events.interactionEnd()
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (event.key !== 'Enter' || event.defaultPrevented) return
        event.preventDefault()
        events.blur()
      }}
      onChange={(event) => {
        props.onChange?.(event)
        events.changeText(event.target.value)
      }}
      className={clsx('color-input-field', config.isCapitalized ? 'uppercase' : 'lowercase', props.className)}
    />
  )
})
