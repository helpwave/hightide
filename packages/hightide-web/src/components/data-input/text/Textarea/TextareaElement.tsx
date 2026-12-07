import clsx from 'clsx'
import type { TextareaHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { PropsUtil } from '../../../../utils/propsUtil'
import type { DataAttributes } from '../../../../utils'
import { useTextareaContext } from './TextareaContext'

const Element = 'textarea'

export type TextareaElementProps = TextareaHTMLAttributes<HTMLTextAreaElement> & DataAttributes

export const TextareaElement = forwardRef<HTMLTextAreaElement, TextareaElementProps>(function TextareaElement(
  props,
  forwardedRef
) {
  const { state, events, config, constraints } = useTextareaContext()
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
      onFocus={event => {
        props.onFocus?.(event)
        events.focus()
      }}
      onBlur={event => {
        props.onBlur?.(event)
        events.blur()
        events.interactionEnd()
      }}
      onChange={event => {
        props.onChange?.(event)
        if (constraints.interactionMode === 'editable')
          events.changeValue(event.target.value)
      }}
      className={clsx('textarea input-element', props.className)}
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
