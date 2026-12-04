import type { ChatMessageComposerController } from './ChatMessageComposerController'

export type ChatMessageComposerState = ChatMessageComposerController['state']
export type ChatMessageComposerConstraints = ChatMessageComposerController['constraints']

export type ChatMessageComposerEvent =
  | { type: 'changeValue', value: string }
  | { type: 'send' }

export function chatMessageComposerStateTransition(
  state: ChatMessageComposerState,
  constraints: ChatMessageComposerConstraints,
  event: ChatMessageComposerEvent
): ChatMessageComposerState {
  if (constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    return { ...state, value: event.value }
  case 'send':
    return state
  }
}
