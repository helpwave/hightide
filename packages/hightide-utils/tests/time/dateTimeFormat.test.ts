import { combineTranslation } from '@helpwave/internationalization'
import { hightideTranslation } from '../../src/i18n/translations'
import {
  createDateTimeFormat,
  hightideDateTimeFormats,
  hightideLocaleDateTimeFormats,
  hourCycleOf,
  type DateTimeTranslator
} from '../../src/utils/dateTimeFormat'

const translator = (locale: string): DateTimeTranslator => {
  const translation = combineTranslation(hightideTranslation, locale)
  const translate = ((key: string, values?: { count: number, unit: string }) => {
    if (values?.unit !== undefined) return translation(key as 'time.relativeFuture', values)
    if (values?.count !== undefined) return translation(key as 'time.day', { count: values.count })
    return translation(key as 'time.today')
  }) as DateTimeTranslator
  return translate
}

const sample = new Date(2024, 5, 1, 15, 5)

describe('locale date time formatting', () => {
  test('shares one format across locales with the same date order and hour cycle', () => {
    expect(hightideLocaleDateTimeFormats['de-DE']).toBe(hightideLocaleDateTimeFormats['pl-PL'])
    expect(hightideLocaleDateTimeFormats['de-DE']).toBe(hightideLocaleDateTimeFormats['ro-RO'])
    expect(hightideLocaleDateTimeFormats['pt-BR']).toBe(hightideLocaleDateTimeFormats['fr-FR'])
    expect(hightideLocaleDateTimeFormats['en-US']).toBe(hightideDateTimeFormats.monthDaySlash12)
    expect(hightideLocaleDateTimeFormats['el-GR']).toBe(hightideDateTimeFormats.dayMonthSlash12)
  })

  test('formats de-DE with day-first dates and 24 hour time', () => {
    const format = createDateTimeFormat(hightideLocaleDateTimeFormats['de-DE'], translator('de-DE'))
    expect(format.absolute.date(sample)).toBe('01.06.2024')
    expect(format.absolute.time(sample)).toBe('15:05')
    expect(format.absolute.dateTime(sample)).toBe('01.06.2024 15:05')
    expect(hourCycleOf(format.absolute.time)).toBe('24h')
    expect(format.relative.day(new Date())).toBe('Heute')
  })

  test('formats en-US with month-first dates and 12 hour time', () => {
    const format = createDateTimeFormat(hightideLocaleDateTimeFormats['en-US'], translator('en-US'))
    expect(format.absolute.date(sample)).toBe('06/01/2024')
    expect(format.absolute.time(sample)).toBe('3:05 PM')
    expect(format.absolute.dateTime(sample)).toBe('06/01/2024 3:05 PM')
    expect(hourCycleOf(format.absolute.time)).toBe('12h')
    expect(format.relative.day(new Date())).toBe('Today')
  })

  test('formats a past day from the locale translation', () => {
    const past = new Date()
    past.setDate(past.getDate() - 3)
    const german = createDateTimeFormat(hightideLocaleDateTimeFormats['de-DE'], translator('de-DE'))
    const english = createDateTimeFormat(hightideLocaleDateTimeFormats['en-US'], translator('en-US'))
    expect(german.relative.day(past)).toBe('vor 3 Tage')
    expect(english.relative.day(past)).toBe('3 Days ago')
  })
})
