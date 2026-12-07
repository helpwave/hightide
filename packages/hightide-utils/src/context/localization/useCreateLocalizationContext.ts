import { useCallback, useEffect, useMemo } from 'react'
import { useStableEvent } from '../../hooks/useStableEvent'
import { useSimpleStoreSyncedValue, type SimpleValueStore } from '../../hooks/useSimpleStoreSyncedValue'
import type { LocalizationContextValue, SupportedLocalesConfig } from './LocalizationContext'
import { StringUnionUtils } from '../../utils/stringUnion'
import { CalendarTypeUtils, DateUtils, type CalendarType, type Weekday } from '../../utils/date'

const hightideDefaultStartingWeekday: Weekday = 'monday'
const hightideDefaultCalendarType: CalendarType = 'Gregorian'

export type UseCreateLocalizationContextProps = {
  store: SimpleValueStore,
  fallbackLocale: string,
  supportedLocales: SupportedLocalesConfig,
  fallbackStartingWeekday?: Weekday,
  fallbackCalendarType?: CalendarType,
  locale?: string,
  systemLocale?: string,
  startingWeekday?: Weekday,
  calendarType?: CalendarType,
  onChangedLocale?: (locale: string) => void,
  onChangedStartingWeekday?: (startingWeekday: Weekday) => void,
  onChangedCalendarType?: (calendarType: CalendarType) => void,
}

export const useCreateLocalizationContext = ({
  store,
  fallbackLocale,
  supportedLocales,
  fallbackStartingWeekday,
  fallbackCalendarType,
  locale,
  systemLocale,
  startingWeekday,
  calendarType,
  onChangedLocale,
  onChangedStartingWeekday,
  onChangedCalendarType,
}: UseCreateLocalizationContextProps): LocalizationContextValue => {
  const supportedLocaleKeys = useMemo(
    () => Object.keys(supportedLocales),
    [supportedLocales]
  )

  const {
    value: storedLocale,
    setValue: setStoredLocale,
    deleteValue: deleteStoredLocale,
  } = useSimpleStoreSyncedValue<string>({
    store,
    key: 'locale',
    decode: useCallback((value: string) => {
      if (StringUnionUtils.isUnionValue(value, supportedLocaleKeys)) return value
      return null
    }, [supportedLocaleKeys]),
    encode: useCallback((value) => value, []),
  })
  const {
    value: storedStartingWeekday,
    setValue: setStoredStartingWeekday,
    deleteValue: deleteStoredStartingWeekday,
  } = useSimpleStoreSyncedValue<Weekday>({
    store,
    key: 'startingWeekday',
    decode: useCallback((value: string) => {
      if (StringUnionUtils.isUnionValue(value, DateUtils.weekDayList)) return value
      return null
    }, []),
    encode: useCallback((value) => value, []),
  })
  const {
    value: storedCalendarType,
    setValue: setStoredCalendarType,
    deleteValue: deleteStoredCalendarType,
  } = useSimpleStoreSyncedValue<CalendarType>({
    store,
    key: 'calendarType',
    decode: useCallback((value: string) => {
      if (CalendarTypeUtils.typeCheck(value)) return value
      return null
    }, []),
    encode: useCallback((value) => value, []),
  })

  const resolvedLocale = useMemo(() => {
    if (locale && locale !== 'system') {
      return locale
    }
    if (storedLocale) {
      return storedLocale
    }
    if (systemLocale && StringUnionUtils.isUnionValue(systemLocale, supportedLocaleKeys)) {
      return systemLocale
    }
    return fallbackLocale
  }, [fallbackLocale, locale, storedLocale, supportedLocaleKeys, systemLocale])

  useEffect(() => {
    if (!locale) return
    if (locale === 'system') {
      deleteStoredLocale()
    } else if (StringUnionUtils.isUnionValue(locale, supportedLocaleKeys)) {
      setStoredLocale(locale)
    }
  }, [locale, deleteStoredLocale, setStoredLocale, supportedLocaleKeys])

  const localeDefaults = supportedLocales[resolvedLocale]

  const resolvedStartingWeekday: Weekday = useMemo(() => {
    return startingWeekday
      ?? storedStartingWeekday
      ?? localeDefaults?.defaultStartingWeekday
      ?? fallbackStartingWeekday
      ?? hightideDefaultStartingWeekday
  }, [startingWeekday, storedStartingWeekday, localeDefaults?.defaultStartingWeekday, fallbackStartingWeekday])

  useEffect(() => {
    if (startingWeekday === undefined) return
    setStoredStartingWeekday(startingWeekday)
  }, [startingWeekday, setStoredStartingWeekday])

  const resolvedCalendarType: CalendarType = useMemo(() => {
    return calendarType
      ?? storedCalendarType
      ?? localeDefaults?.defaultCalendarType
      ?? fallbackCalendarType
      ?? hightideDefaultCalendarType
  }, [calendarType, storedCalendarType, localeDefaults?.defaultCalendarType, fallbackCalendarType])

  useEffect(() => {
    if (calendarType === undefined) return
    setStoredCalendarType(calendarType)
  }, [calendarType, setStoredCalendarType])

  const onChangeRef = useStableEvent(onChangedLocale)

  useEffect(() => {
    onChangeRef?.(resolvedLocale)
  }, [resolvedLocale, onChangeRef])

  const onChangeStartingWeekdayRef = useStableEvent(onChangedStartingWeekday)

  useEffect(() => {
    onChangeStartingWeekdayRef?.(resolvedStartingWeekday)
  }, [resolvedStartingWeekday, onChangeStartingWeekdayRef])

  const onChangeCalendarTypeRef = useStableEvent(onChangedCalendarType)

  useEffect(() => {
    onChangeCalendarTypeRef?.(resolvedCalendarType)
  }, [resolvedCalendarType, onChangeCalendarTypeRef])

  const setLocale = useCallback((newLocale: string) => {
    if (locale !== undefined) {
      console.warn(
        'useCreateLocalizationContext: Attempting to change the locale while setting a fixed locale won\'t have any effect. '
          + 'Change the locale provided to the LocalizationProvider instead.'
      )
      return
    }
    if (newLocale === 'system') {
      deleteStoredLocale()
      return
    }
    if (!StringUnionUtils.isUnionValue(newLocale, supportedLocaleKeys)) return
    setStoredLocale(newLocale)
  }, [deleteStoredLocale, locale, setStoredLocale, supportedLocaleKeys])

  const setStartingWeekday = useCallback((newStartingWeekday: Weekday | null) => {
    if (startingWeekday !== undefined) {
      console.warn(
        'useCreateLocalizationContext: Attempting to change the starting weekday while setting a fixed starting weekday won\'t have any effect. '
          + 'Change the startingWeekday provided to the LocalizationProvider instead.'
      )
      return
    }
    if (newStartingWeekday === null) {
      deleteStoredStartingWeekday()
    } else {
      setStoredStartingWeekday(newStartingWeekday)
    }
  }, [deleteStoredStartingWeekday, setStoredStartingWeekday, startingWeekday])

  const setCalendarType = useCallback((newCalendarType: CalendarType | null) => {
    if (calendarType !== undefined) {
      console.warn(
        'useCreateLocalizationContext: Attempting to change the calendar type while setting a fixed calendar type won\'t have any effect. '
          + 'Change the calendarType provided to the LocalizationProvider instead.'
      )
      return
    }
    if (newCalendarType === null) {
      deleteStoredCalendarType()
    } else {
      setStoredCalendarType(newCalendarType)
    }
  }, [calendarType, deleteStoredCalendarType, setStoredCalendarType])

  return {
    locale: resolvedLocale,
    setLocale,
    supportedLocales,
    startingWeekday: resolvedStartingWeekday,
    setStartingWeekday,
    calendarType: resolvedCalendarType,
    setCalendarType,
    isInitialized: store.isInitialized,
  }
}
