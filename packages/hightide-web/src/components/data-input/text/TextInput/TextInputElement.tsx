import clsx from 'clsx'
import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useTextInputController } from './TextInputContext'
import type { DataAttributes } from '../../../../utils'

const Element = 'input'

export type TextInputElementProps = InputHTMLAttributes<HTMLInputElement> & DataAttributes

export const TextInputElement = forwardRef<HTMLInputElement, TextInputElementProps>(function TextInputElement(
  props,
  forwardedRef
) {
  const { state, actions, events, config, constraints } = useTextInputController()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const { isInvalid, isRequired } = config

  return (
    <Element
      {...props}
      value={state.value}
      ref={forwardedRef}
      id={config.inputId ?? props.id}
      disabled={isDisabled}
      readOnly={isReadOnly}
      required={isRequired}
      onBlur={event => {
        props.onBlur?.(event)
        events.interactionEnd()
      }}
      onChange={event => {
        props.onChange?.(event)
        if(constraints.interactionMode === 'editable')
          actions.changeValue(event.target.value)
      }}
      onPaste={(event) => {
        props.onPaste?.(event)
        if(constraints.interactionMode === 'editable')
          events.interactionEnd()
      }}
      className={clsx('text-input input-element', props.className)}
      data-value={PropsUtil.dataAttributes.bool(!!state.value)}
      {...PropsUtil.dataAttributes.interactionStates({
        invalid: isInvalid,
        disabled: isDisabled,
        readOnly: isReadOnly,
        required: isRequired,
      })}
      {...PropsUtil.aria.interactionStates({
        invalid: isInvalid,
        disabled: isDisabled,
        readOnly: isReadOnly,
        required: isRequired,
      }, props)}
    />
  )
})
