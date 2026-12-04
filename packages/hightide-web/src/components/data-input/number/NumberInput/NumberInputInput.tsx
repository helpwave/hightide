import clsx from 'clsx'
import type { CSSProperties, InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useNumberInputContext } from './NumberInputContext'

export type NumberInputInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'type' | 'min' | 'max'>

export const NumberInputInput = forwardRef<HTMLInputElement, NumberInputInputProps>(function NumberInputInput({
  ...props
}, forwardedRef) {
  const { state, events, config, constraints } = useNumberInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const {
    isInvalid,
    isRequired,
    approximateMaxCharacters,
    formatDisplayedValue,
    parseDisplayedValue,
  } = config
  const displayed = Number.isFinite(state.value)
    ? (formatDisplayedValue?.(Math.round(state.value)) ?? String(Math.round(state.value)))
    : ''

  return (
    <input
      {...props}
      ref={forwardedRef}
      type="text"
      inputMode="numeric"
      value={displayed}
      id={config.inputId ?? props.id}
      disabled={isDisabled}
      readOnly={isReadOnly}
      required={isRequired}
      min={constraints.minimum}
      max={constraints.maximum}
      onBlur={(event) => {
        props.onBlur?.(event)
        events.interactionEnd()
      }}
      onChange={(event) => {
        props.onChange?.(event)
        if (constraints.interactionMode === 'editable') {
          const parsed = parseDisplayedValue?.(event.target.value) ?? Number(event.target.value)
          events.changeValue(parsed)
        }
      }}
      data-value={PropsUtil.dataAttributes.bool(Number.isFinite(state.value))}
      {...PropsUtil.dataAttributes.interactionStates({
        disabled: isDisabled,
        invalid: isInvalid,
        readOnly: isReadOnly,
        required: isRequired,
      })}
      {...PropsUtil.aria.interactionStates({
        disabled: isDisabled,
        invalid: isInvalid,
        readOnly: isReadOnly,
        required: isRequired,
      }, props)}
      className={clsx('input-element number-input', props.className)}
      style={{
        ...props.style,
        '--number-input-approximate-max-characters': approximateMaxCharacters,
      } as CSSProperties}
    />
  )
})
