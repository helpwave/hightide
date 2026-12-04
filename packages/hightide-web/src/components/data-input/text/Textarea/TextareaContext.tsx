import { createContext, useContext } from 'react'
import type { TextareaController } from './TextareaController'

export const TextareaContext = createContext<TextareaController | null>(null)

export function useTextareaContext(): TextareaController {
  const context = useContext(TextareaContext)
  if (!context) throw new Error('useTextareaContext must be used inside a Textarea.StateManager')
  return context
}
