import { createContext, useContext } from 'react'
import type { TextInputController } from './TextInputController'

export const TextInputContext = createContext<TextInputController | null>(null)

export function useTextInputController(): TextInputController {
  const context = useContext(TextInputContext)
  if (!context) throw new Error('useTextInputController must be used inside a Provider of TextInputContext')
  return context
}
