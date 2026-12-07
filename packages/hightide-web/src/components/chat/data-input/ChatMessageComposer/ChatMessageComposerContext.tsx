import { createContext, useContext } from 'react'
import type { ChatMessageComposerController } from './ChatMessageComposerController'

export type ChatMessageComposerContextValue = ChatMessageComposerController

export const ChatMessageComposerContext = createContext<ChatMessageComposerController | null>(null)

export function useChatMessageComposerContext(): ChatMessageComposerController {
  const context = useContext(ChatMessageComposerContext)
  if (!context) {
    throw new Error('useChatMessageComposerContext must be used inside a ChatMessageComposer.StateManager')
  }
  return context
}
