import type { DateTimeMode } from './date'

export type DateTimeFormattingFunction = (date: Date) => string

export const relativeDateTimePrecisions = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'] as const
export type RelativeDateTimePrecision = typeof relativeDateTimePrecisions[number]

export type HourCycle = '12h' | '24h'

export type DateOrder = 'dmy-dot' | 'mdy-slash' | 'dmy-slash'

export type DateTimeFormatShape = {
  dateOrder: DateOrder,
  hourCycle: HourCycle,
}

export type LocaleDateTimeFormat = {
  absolute: {
    date: DateTimeFormattingFunction,
    time: DateTimeFormattingFunction,
    dateTime: DateTimeFormattingFunction,
  },
  relative: Record<RelativeDateTimePrecision, DateTimeFormattingFunction>,
}

type UnitKey =
  | 'time.second'
  | 'time.minute'
  | 'time.hour'
  | 'time.day'
  | 'time.week'
  | 'time.month'
  | 'time.year'

export type DateTimeTranslator = {
  (key: 'time.today' | 'time.yesterday' | 'time.tomorrow' | 'dayPeriod'): string,
  (key: 'time.relativeFuture' | 'time.relativePast', values: { count: number, unit: string }): string,
  (key: UnitKey, values: { count: number }): string,
}

const unitKey: Record<RelativeDateTimePrecision, UnitKey> = {
  second: 'time.second',
  minute: 'time.minute',
  hour: 'time.hour',
  day: 'time.day',
  week: 'time.week',
  month: 'time.month',
  year: 'time.year',
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

const formatDate = (date: Date, order: DateOrder): string => {
  const day = pad(date.getDate())
  const month = pad(date.getMonth() + 1)
  const year = String(date.getFullYear())
  if (order === 'mdy-slash') return `${month}/${day}/${year}`
  if (order === 'dmy-slash') return `${day}/${month}/${year}`
  return `${day}.${month}.${year}`
}

const dayPeriodLabels = (translate: DateTimeTranslator): readonly [string, string] => {
  const [am = '', pm = ''] = translate('dayPeriod').split('/')
  return [am.trim(), pm.trim()]
}

const formatTime = (date: Date, cycle: HourCycle, translate: DateTimeTranslator): string => {
  const minute = pad(date.getMinutes())
  if (cycle === '24h') return `${pad(date.getHours())}:${minute}`
  const hour12 = date.getHours() % 12 || 12
  const [am, pm] = dayPeriodLabels(translate)
  const period = date.getHours() < 12 ? am : pm
  return `${hour12}:${minute} ${period}`
}

const startOfLocalDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate())

const differenceIn = (date: Date, precision: RelativeDateTimePrecision, now: Date): number => {
  const diffMs = date.getTime() - now.getTime()
  switch (precision) {
  case 'second':
    return Math.round(diffMs / 1000)
  case 'minute':
    return Math.round(diffMs / 60000)
  case 'hour':
    return Math.round(diffMs / 3600000)
  case 'day':
    return Math.round((startOfLocalDay(date).getTime() - startOfLocalDay(now).getTime()) / 86400000)
  case 'week':
    return Math.round((startOfLocalDay(date).getTime() - startOfLocalDay(now).getTime()) / (7 * 86400000))
  case 'month':
    return (date.getFullYear() - now.getFullYear()) * 12 + date.getMonth() - now.getMonth()
  case 'year':
    return date.getFullYear() - now.getFullYear()
  }
}

const relativeFormatters = (
  translate: DateTimeTranslator
): Record<RelativeDateTimePrecision, DateTimeFormattingFunction> => {
  return Object.fromEntries(relativeDateTimePrecisions.map((precision) => {
    const format: DateTimeFormattingFunction = (date) => {
      const difference = differenceIn(date, precision, new Date())
      if (precision === 'day' && difference === 0) return translate('time.today')
      if (precision === 'day' && difference === -1) return translate('time.yesterday')
      if (precision === 'day' && difference === 1) return translate('time.tomorrow')
      const count = Math.abs(difference)
      const unit = translate(unitKey[precision], { count })
      const phrase = difference < 0 ? 'time.relativePast' : 'time.relativeFuture'
      return translate(phrase, { count, unit })
    }
    return [precision, format]
  })) as Record<RelativeDateTimePrecision, DateTimeFormattingFunction>
}

export const createDateTimeFormat = (
  shape: DateTimeFormatShape,
  translate: DateTimeTranslator
): LocaleDateTimeFormat => {
  const date = (value: Date) => formatDate(value, shape.dateOrder)
  const time = (value: Date) => formatTime(value, shape.hourCycle, translate)
  return {
    absolute: {
      date,
      time,
      dateTime: (value) => `${date(value)} ${time(value)}`,
    },
    relative: relativeFormatters(translate),
  }
}

export const hightideDateTimeFormats = {
  dayMonthDot24: { dateOrder: 'dmy-dot', hourCycle: '24h' },
  dayMonthSlash24: { dateOrder: 'dmy-slash', hourCycle: '24h' },
  monthDaySlash12: { dateOrder: 'mdy-slash', hourCycle: '12h' },
  dayMonthSlash12: { dateOrder: 'dmy-slash', hourCycle: '12h' },
} as const satisfies Record<string, DateTimeFormatShape>

export const hightideLocaleDateTimeFormats: Record<string, DateTimeFormatShape> = {
  'de-DE': hightideDateTimeFormats.dayMonthDot24,
  'pl-PL': hightideDateTimeFormats.dayMonthDot24,
  'ru-RU': hightideDateTimeFormats.dayMonthDot24,
  'tr-TR': hightideDateTimeFormats.dayMonthDot24,
  'ro-RO': hightideDateTimeFormats.dayMonthDot24,
  'pt-BR': hightideDateTimeFormats.dayMonthSlash24,
  'es-ES': hightideDateTimeFormats.dayMonthSlash24,
  'fr-FR': hightideDateTimeFormats.dayMonthSlash24,
  'it-IT': hightideDateTimeFormats.dayMonthSlash24,
  'nl-NL': hightideDateTimeFormats.dayMonthSlash24,
  'en-US': hightideDateTimeFormats.monthDaySlash12,
  'el-GR': hightideDateTimeFormats.dayMonthSlash12,
}

export const fallbackLocaleDateTimeFormat = hightideDateTimeFormats.monthDaySlash12

export const hourCycleOf = (format: DateTimeFormattingFunction): HourCycle => {
  const sample = new Date(2000, 0, 1, 15, 5)
  return format(sample).includes('15') ? '24h' : '12h'
}

export type LocalizedDateTimeFormatOptions =
  | { type: 'absolute', shown: DateTimeMode }
  | { type: 'relative', precision: RelativeDateTimePrecision }
  | { type: 'custom', formatter: DateTimeFormattingFunction }

export const resolveDateTimeFormat = (
  format: DateTimeFormatShape | undefined,
  options: LocalizedDateTimeFormatOptions,
  translate: DateTimeTranslator
): DateTimeFormattingFunction => {
  if (options.type === 'custom') return options.formatter
  const resolved = createDateTimeFormat(format ?? fallbackLocaleDateTimeFormat, translate)
  if (options.type === 'absolute') return resolved.absolute[options.shown]
  return resolved.relative[options.precision]
}
