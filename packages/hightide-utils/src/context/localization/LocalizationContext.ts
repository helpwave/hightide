import { createContext } from 'react'
import type { CalendarType, Weekday } from '../../utils/date'
import type { DateTimeFormatShape } from '../../utils/dateTimeFormat'

export type Locale = string

export type { Weekday, CalendarType }

export type LocaleInformation = {
  localeName: string,
  defaultStartingWeekday?: Weekday,
  defaultCalendarType?: CalendarType,
  dateTimeFormat?: DateTimeFormatShape,
}

export type SupportedLocalesConfig = Record<string, LocaleInformation>

export type LocalizationConfig = {
  fallbackLocale: string,
  supportedLocales: SupportedLocalesConfig,
}

export type LocalizationContextValue = {
  locale: Locale,
  setLocale: (locale: Locale) => void,
  startingWeekday: Weekday,
  setStartingWeekday: (startingWeekday: Weekday | null) => void,
  calendarType: CalendarType,
  setCalendarType: (calendarType: CalendarType | null) => void,
  supportedLocales: SupportedLocalesConfig,
  isInitialized: boolean,
}

export const LocalizationContext = createContext<LocalizationContextValue | null>(null)
