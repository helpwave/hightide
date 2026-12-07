import { useEffect, useMemo, useState } from 'react'
import { DateUtils, resolveDateTimeFormat, type DateTimeMode } from '@helpwave/hightide-utils/utils'
import type { HightideTranslationLocales } from '@helpwave/hightide-utils/i18n'
import { hightideDateTimeTranslator, useDateTimeTranslator, useLocalization } from '../global-contexts/localization/forward-exports'

export interface UseUpdatingDateStringProps {
  date: Date,
  absoluteFormat?: DateTimeMode,
  localeOverride?: HightideTranslationLocales,
}

type DateAndTimeStrings = {
  compareDate: Date,
  absolute: string,
  relative: string,
}

export const useUpdatingDateString = ({ absoluteFormat = 'dateTime', localeOverride, date }: UseUpdatingDateStringProps) => {
  const { locale: contextLocale, supportedLocales } = useLocalization()
  const contextTranslate = useDateTimeTranslator()
  const locale = localeOverride ?? contextLocale
  const format = supportedLocales[locale]?.dateTimeFormat
  const translate = useMemo(
    () => localeOverride && localeOverride !== contextLocale ? hightideDateTimeTranslator(localeOverride) : contextTranslate,
    [contextLocale, contextTranslate, localeOverride]
  )
  const absoluteFormatFor = useMemo(
    () => resolveDateTimeFormat(format, { type: 'absolute', shown: absoluteFormat }, translate),
    [absoluteFormat, format, translate]
  )
  const relativeFormat = useMemo(
    () => resolveDateTimeFormat(format, { type: 'relative', precision: 'day' }, translate),
    [format, translate]
  )
  const [dateAndTimeStrings, setDateAndTimeStrings] = useState<DateAndTimeStrings>({
    compareDate: date,
    absolute: absoluteFormatFor(date),
    relative: relativeFormat(date),
  })

  useEffect(() => {
    setDateAndTimeStrings({
      compareDate: date,
      absolute: absoluteFormatFor(date),
      relative: relativeFormat(date),
    })
  }, [absoluteFormatFor, date, relativeFormat])

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>

    const startTimer = () => {
      const now = new Date()
      const diff = Math.abs((date.getTime() - now.getTime()) / 1000)

      let delayInSeconds: number

      if(diff < DateUtils.timesInSeconds.minute) {
        delayInSeconds = DateUtils.timesInSeconds.second
      } else if(diff < DateUtils.timesInSeconds.hour) {
        delayInSeconds = DateUtils.timesInSeconds.minute
      } else {
        delayInSeconds = DateUtils.timesInSeconds.hour
      }

      timeoutId = setInterval(() => {
        setDateAndTimeStrings({
          compareDate: date,
          absolute: absoluteFormatFor(date),
          relative: relativeFormat(date),
        })
      }, delayInSeconds * 1000 / 2)
    }

    startTimer()

    return () => clearInterval(timeoutId)
  }, [absoluteFormatFor, date, relativeFormat])

  return {
    absolute: dateAndTimeStrings.absolute,
    relative: dateAndTimeStrings.relative,
  }
}
