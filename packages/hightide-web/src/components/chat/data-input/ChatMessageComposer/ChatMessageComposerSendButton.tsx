import type { ComponentProps } from 'react'
import { forwardRef } from 'react'
import { SendHorizontal } from 'lucide-react'
import clsx from 'clsx'
import { IconButton } from '../../../interaction/IconButton'
import { Icon } from '../../../visualization/Icon'
import { useChatMessageComposerContext } from './ChatMessageComposerContext'

export type ChatMessageComposerSendButtonProps = ComponentProps<typeof IconButton>

export const ChatMessageComposerSendButton = forwardRef<HTMLButtonElement, ChatMessageComposerSendButtonProps>(
  function ChatMessageComposerSendButton(props, forwardedRef) {
    const { state, events, constraints } = useChatMessageComposerContext()
    const canEdit = constraints.interactionMode === 'editable'
    const isEmpty = !state.value.trim()

    return (
      <IconButton
        tooltip="Send"
        color="primary"
        variant="filled"
        size="md"
        {...props}
        ref={forwardedRef}
        disabled={props.disabled || !canEdit || isEmpty}
        onClick={event => {
          props.onClick?.(event)
          if (event.defaultPrevented || !canEdit || isEmpty) {
            return
          }
          events.send()
        }}
        className={clsx('chat-message-composer-send-button', props.className)}
      >
        {props.children ?? <Icon icon={SendHorizontal} />}
      </IconButton>
    )
  }
)
