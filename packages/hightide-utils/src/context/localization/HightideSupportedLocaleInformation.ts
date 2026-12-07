import type { LocaleInformation } from './LocalizationContext'
import { hightideLocaleDateTimeFormats } from '../../utils/dateTimeFormat'

export const HightideSupportedLocaleInformation: Record<string, LocaleInformation> = {
  'de-DE': {
    localeName: 'Deutsch',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['de-DE'],
  },
  'en-US': {
    localeName: 'English (US)',
    defaultStartingWeekday: 'sunday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['en-US'],
  },
  'pt-BR': {
    localeName: 'Português (Brasil)',
    defaultStartingWeekday: 'sunday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['pt-BR'],
  },
  'es-ES': {
    localeName: 'Español',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['es-ES'],
  },
  'fr-FR': {
    localeName: 'Français',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['fr-FR'],
  },
  'nl-NL': {
    localeName: 'Nederlands',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['nl-NL'],
  },
  'it-IT': {
    localeName: 'Italiano',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['it-IT'],
  },
  'pl-PL': {
    localeName: 'Polski',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['pl-PL'],
  },
  'tr-TR': {
    localeName: 'Türkçe',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['tr-TR'],
  },
  'ro-RO': {
    localeName: 'Română',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['ro-RO'],
  },
  'el-GR': {
    localeName: 'Ελληνικά',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['el-GR'],
  },
  'ru-RU': {
    localeName: 'Русский',
    defaultStartingWeekday: 'monday',
    defaultCalendarType: 'Gregorian',
    dateTimeFormat: hightideLocaleDateTimeFormats['ru-RU'],
  },
}
