import type { TextareaHTMLAttributes } from 'react'
import { forwardRef, useCallback, useLayoutEffect, useRef } from 'react'
import clsx from 'clsx'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useWindowResizeObserver } from '../../../../hooks/useWindowResizeObserver'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useChatMessageComposerContext } from './ChatMessageComposerContext'

const MAX_INPUT_LINES = 7

export type ChatMessageComposerTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export const ChatMessageComposerTextarea = forwardRef<HTMLTextAreaElement, ChatMessageComposerTextareaProps>(
  function ChatMessageComposerTextarea(props, forwardedRef) {
    const { state, events, config, constraints } = useChatMessageComposerContext()
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const isDisabled = constraints.interactionMode === 'disabled'
    const isReadOnly = constraints.interactionMode === 'readonly'

    const syncTextareaHeight = useCallback(() => {
      const textarea = textareaRef.current
      if (!textarea) {
        return
      }
      textarea.style.height = '0px'
      const lineHeight = Number.parseFloat(getComputedStyle(textarea).lineHeight)
      const maxHeight = Number.isFinite(lineHeight) ? lineHeight * MAX_INPUT_LINES : textarea.scrollHeight
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    }, [])

    useLayoutEffect(() => {
      syncTextareaHeight()
    }, [state.value, syncTextareaHeight])

    useWindowResizeObserver(syncTextareaHeight)

    return (
      <textarea
        {...props}
        ref={ReactUtils.assingRefsBuilder([textareaRef, forwardedRef])}
        className={clsx('chat-message-composer-input', props.className)}
        id={props.id ?? config.inputId}
        rows={props.rows ?? 1}
        value={state.value}
        disabled={isDisabled}
        readOnly={isReadOnly}
        required={config.isRequired}
        onChange={event => {
          props.onChange?.(event)
          if (constraints.interactionMode !== 'editable') return
          events.changeValue(event.target.value)
        }}
        onBlur={event => {
          props.onBlur?.(event)
          events.interactionEnd()
        }}
        onKeyDown={event => {
          props.onKeyDown?.(event)
          if (event.defaultPrevented) {
            return
          }
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            if (constraints.interactionMode !== 'editable') return
            const trimmed = state.value.trim()
            if (!trimmed) {
              return
            }
            events.send()
          }
        }}
        {...PropsUtil.dataAttributes.interactionStates({
          invalid: config.isInvalid,
          disabled: isDisabled,
          readOnly: isReadOnly,
          required: config.isRequired,
        })}
        {...PropsUtil.aria.interactionStates({
          invalid: config.isInvalid,
          disabled: isDisabled,
          readOnly: isReadOnly,
          required: config.isRequired,
        })}
      />
    )
  }
)
