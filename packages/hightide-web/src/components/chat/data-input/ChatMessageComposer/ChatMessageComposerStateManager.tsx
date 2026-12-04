import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../../data-input/domInput'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { ChatMessageComposerContext } from './ChatMessageComposerContext'
import type { ChatMessageComposerController } from './ChatMessageComposerController'
import {
  chatMessageComposerStateTransition,
  type ChatMessageComposerEvent,
  type ChatMessageComposerState
} from './ChatMessageComposerState'

export type ChatMessageComposerStateManagerProps = DOMInputStateManagerProps<ChatMessageComposerState, ChatMessageComposerEvent> & {
  onSend: (value: string) => void,
}

export function ChatMessageComposerStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onSend,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
}: ChatMessageComposerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const onSendStable = useStableEvent(onSend)

  const [value, setValue] = useControllableState<string>({
    value: controlledValue,
    initialValue: initialValue ?? '',
    onValueChange,
  })

  const state = useMemo<ChatMessageComposerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<ChatMessageComposerController['constraints']>(() => ({
    interactionMode,
  }), [interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<ChatMessageComposerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const events = useMemo<ChatMessageComposerController['events']>(() => ({
    changeValue: (nextValue: string) => {
      const event: ChatMessageComposerEvent = { type: 'changeValue', value: nextValue }
      const nextState = chatMessageComposerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    },
    send: () => {
      const value = stateRef.current.value
      const event: ChatMessageComposerEvent = { type: 'send' }
      const nextState = chatMessageComposerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
      onSendStable(value)
    },
    interactionEnd: onInteractionEndStable,
  }), [constraintsRef, onEventStable, onSendStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<ChatMessageComposerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <ChatMessageComposerContext.Provider value={contextValue}>
      {children}
    </ChatMessageComposerContext.Provider>
  )
}
