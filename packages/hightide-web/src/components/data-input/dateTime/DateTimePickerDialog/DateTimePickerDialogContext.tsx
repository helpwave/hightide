import type { RefObject } from 'react'
import { createContext, useContext } from 'react'
import type { DateTimePickerDialogController } from './DateTimePickerDialogController'

export const DateTimePickerDialogContext = createContext<DateTimePickerDialogController | null>(null)

export function useDateTimePickerDialogContext(): DateTimePickerDialogController {
  const context = useContext(DateTimePickerDialogContext)
  if (!context) throw new Error('useDateTimePickerDialogContext must be used inside a DateTimePickerDialog.StateManager')
  return context
}

export type DateTimePickerDialogChrome = {
  isCompact: boolean,
  isSplit: boolean,
  pairRef: RefObject<HTMLDivElement | null>,
}

export const DateTimePickerDialogChromeContext = createContext<DateTimePickerDialogChrome | null>(null)

export function useDateTimePickerDialogChrome(): DateTimePickerDialogChrome {
  const context = useContext(DateTimePickerDialogChromeContext)
  if (!context) throw new Error('useDateTimePickerDialogChrome must be used inside a DateTimePickerDialog.Layout')
  return context
}
