import { combineTranslation } from '@helpwave/internationalization'
import { useMemo } from 'react'
import type { HightideTranslationEntries } from '../../i18n/translations'
import { hightideTranslation } from '../../i18n/translations'
import { useHightideTranslation } from '../translation/useHightideTranslation'
import {
  resolveDateTimeFormat,
  type DateTimeFormattingFunction,
  type DateTimeTranslator,
  type LocalizedDateTimeFormatOptions
} from '../../utils/dateTimeFormat'
import { useLocalization } from './useLocalization'

type Translation = (
  key: keyof HightideTranslationEntries,
  values?: { count: number, unit?: string }
) => string

const bindTranslator = (translation: Translation): DateTimeTranslator => {
  const translate = ((key: string, values?: { count: number, unit: string }) => {
    if (values?.unit !== undefined) {
      return translation(key as 'time.relativeFuture', values)
    }
    if (values?.count !== undefined) {
      return translation(key as 'time.day', { count: values.count })
    }
    return translation(key as 'time.today')
  }) as DateTimeTranslator
  return translate
}

export const useDateTimeTranslator = (): DateTimeTranslator => {
  const translation = useHightideTranslation() as Translation
  return useMemo(() => bindTranslator(translation), [translation])
}

export const hightideDateTimeTranslator = (locale: string): DateTimeTranslator => {
  return bindTranslator(combineTranslation(hightideTranslation, locale) as Translation)
}

export const useLocalizedDateTimeFormatter = (
  options: LocalizedDateTimeFormatOptions
): DateTimeFormattingFunction => {
  const { locale, supportedLocales } = useLocalization()
  const translate = useDateTimeTranslator()
  const format = supportedLocales[locale]?.dateTimeFormat
  const kind = options.type
  const shown = options.type === 'absolute' ? options.shown : undefined
  const precision = options.type === 'relative' ? options.precision : undefined
  const custom = options.type === 'custom' ? options.formatter : undefined
  return useMemo(() => {
    if (kind === 'absolute' && shown) return resolveDateTimeFormat(format, { type: 'absolute', shown }, translate)
    if (kind === 'relative' && precision) return resolveDateTimeFormat(format, { type: 'relative', precision }, translate)
    return custom ?? resolveDateTimeFormat(format, { type: 'absolute', shown: 'dateTime' }, translate)
  }, [custom, format, kind, precision, shown, translate])
}
