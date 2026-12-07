import { useContext } from 'react'
import { LocalizationContext } from './LocalizationContext'

export const useDateTimeFormat = () => {
  const context = useContext(LocalizationContext)
  return {
    startingWeekday: context?.startingWeekday ?? 'monday',
    calendarType: context?.calendarType ?? 'Gregorian',
  }
}
