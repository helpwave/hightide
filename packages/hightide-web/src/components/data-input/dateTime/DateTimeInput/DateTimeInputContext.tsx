import { createContext, useContext } from 'react'
import type { DateTimeInputController } from './DateTimeInputController'

export const DateTimeInputContext = createContext<DateTimeInputController | null>(null)

export function useDateTimeInputContext(): DateTimeInputController {
  const context = useContext(DateTimeInputContext)
  if (!context) throw new Error('useDateTimeInputContext must be used inside a DateTimeInput.StateManager')
  return context
}
