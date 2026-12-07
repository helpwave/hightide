import { createContext, useContext } from 'react'
import type { DateTimeSegmentInputController } from './DateTimeSegmentInputController'

export const DateTimeSegmentInputContext = createContext<DateTimeSegmentInputController | null>(null)

export function useDateTimeSegmentInputContext(): DateTimeSegmentInputController {
  const context = useContext(DateTimeSegmentInputContext)
  if (!context) throw new Error('useDateTimeSegmentInputContext must be used inside a DateTimeSegmentInput.StateManager')
  return context
}
