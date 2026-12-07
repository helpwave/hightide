import { hourCycleOf, type DateTimeFormattingFunction, type DateTimeMode, type DayPrecision, type SegmentedDateTimeValue, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { DateUtils } from '@helpwave/hightide-utils/utils'

export const dateTimeSegmentTypes = [
  'day',
  'month',
  'year',
  'hour',
  'minute',
  'second',
  'millisecond',
  'dayPeriod',
] as const

export type DateTimeSegmentType = typeof dateTimeSegmentTypes[number]
export type EditableSegmentType = DateTimeSegmentType

export type DateTimeSegment =
  | { kind: 'literal', text: string }
  | { kind: 'editable', type: EditableSegmentType }

export type SegmentValues = Partial<Record<EditableSegmentType, number>>

export type SegmentBuffer = {
  type: EditableSegmentType,
  text: string,
}

export type SegmentEditState = {
  values: SegmentValues,
  buffer: SegmentBuffer | null,
}

export type SegmentBounds = {
  min: number,
  max: number,
}

export type SegmentLayoutOptions = {
  locale: string,
  mode: DateTimeMode,
  dayPrecision: DayPrecision,
  timePrecision: TimePrecision,
  timeFormat: DateTimeFormattingFunction,
}

const dayPeriodPm = 1
const dayPeriodAm = 0

const digitLength: Record<EditableSegmentType, number> = {
  day: 2,
  month: 2,
  year: 4,
  hour: 2,
  minute: 2,
  second: 2,
  millisecond: 3,
  dayPeriod: 0,
}

export const timeUnitTranslationKey = {
  day: 'time.day',
  month: 'time.month',
  year: 'time.year',
  hour: 'time.hour',
  minute: 'time.minute',
  second: 'time.second',
  millisecond: 'time.millisecond',
} as const satisfies Record<Exclude<EditableSegmentType, 'dayPeriod'>, string>

const referenceDate = new Date(2024, 0, 1, 13, 5, 9, 123)

const maxDayFor = (values: SegmentValues): number => {
  if (values.month === undefined) {
    return 31
  }
  return DateUtils.daysInMonth(values.year ?? 2000, values.month - 1)
}

export const clampSegmentDay = (values: SegmentValues): SegmentValues => {
  if (values.day === undefined || values.day <= maxDayFor(values)) return values
  return { ...values, day: maxDayFor(values) }
}

export const segmentBounds = (type: EditableSegmentType, values: SegmentValues, is24HourFormat: boolean): SegmentBounds => {
  switch (type) {
  case 'day':
    return { min: 1, max: 31 }
  case 'month':
    return { min: 1, max: 12 }
  case 'year':
    return { min: 1, max: 9999 }
  case 'hour':
    return is24HourFormat ? { min: 0, max: 23 } : { min: 1, max: 12 }
  case 'minute':
  case 'second':
    return { min: 0, max: 59 }
  case 'millisecond':
    return { min: 0, max: 999 }
  case 'dayPeriod':
    return { min: dayPeriodAm, max: dayPeriodPm }
  }
}

const segmentsFromParts = (parts: Intl.DateTimeFormatPart[]): DateTimeSegment[] => {
  return parts.map((part): DateTimeSegment => {
    switch (part.type) {
    case 'day':
      return { kind: 'editable', type: 'day' }
    case 'month':
      return { kind: 'editable', type: 'month' }
    case 'year':
      return { kind: 'editable', type: 'year' }
    case 'hour':
      return { kind: 'editable', type: 'hour' }
    case 'minute':
      return { kind: 'editable', type: 'minute' }
    case 'second':
      return { kind: 'editable', type: 'second' }
    case 'dayPeriod':
      return { kind: 'editable', type: 'dayPeriod' }
    default:
      return { kind: 'literal', text: part.value }
    }
  })
}

const buildDateSegments = (locale: string, dayPrecision: DayPrecision): DateTimeSegment[] => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric' }
  if (dayPrecision !== 'year') {
    options.month = '2-digit'
  }
  if (dayPrecision === 'day') {
    options.day = '2-digit'
  }
  const parts = new Intl.DateTimeFormat(locale, options).formatToParts(referenceDate)
  return segmentsFromParts(parts)
}

const buildTimeSegments = (locale: string, timePrecision: TimePrecision, is24HourFormat: boolean): DateTimeSegment[] => {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    hourCycle: is24HourFormat ? 'h23' : 'h12',
  }
  if (timePrecision !== 'hour') {
    options.minute = '2-digit'
  }
  if (timePrecision === 'second' || timePrecision === 'millisecond') {
    options.second = '2-digit'
  }
  const parts = new Intl.DateTimeFormat(locale, options).formatToParts(referenceDate)
  const segments = segmentsFromParts(parts)
  if (timePrecision !== 'millisecond') {
    return segments
  }
  return segments.flatMap((segment): DateTimeSegment[] => {
    if (segment.kind === 'editable' && segment.type === 'second') {
      return [segment, { kind: 'literal', text: '.' }, { kind: 'editable', type: 'millisecond' }]
    }
    return [segment]
  })
}

export const buildSegmentLayout = ({ locale, mode, dayPrecision, timePrecision, timeFormat }: SegmentLayoutOptions): DateTimeSegment[] => {
  const is24HourFormat = hourCycleOf(timeFormat) === '24h'
  switch (mode) {
  case 'date':
    return buildDateSegments(locale, dayPrecision)
  case 'time':
    return buildTimeSegments(locale, timePrecision, is24HourFormat)
  case 'dateTime':
    return [
      ...buildDateSegments(locale, dayPrecision),
      { kind: 'literal', text: ' - ' },
      ...buildTimeSegments(locale, timePrecision, is24HourFormat),
    ]
  }
}

export const editableTypesOf = (layout: DateTimeSegment[]): EditableSegmentType[] => {
  return layout.flatMap(segment => segment.kind === 'editable' ? [segment.type] : [])
}

export const segmentIndexInLayout = (layout: DateTimeSegment[], type: DateTimeSegmentType): number => {
  return layout.findIndex(segment => segment.kind === 'editable' && segment.type === type)
}

export const literalFollowingSegment = (layout: DateTimeSegment[], type: DateTimeSegmentType): { index: number, text: string } | null => {
  const index = segmentIndexInLayout(layout, type)
  if (index < 0) return null
  let text = ''
  let literalIndex = -1
  for (let cursor = index + 1; cursor < layout.length; cursor++) {
    const part = layout[cursor]
    if (part.kind !== 'literal') break
    if (literalIndex < 0) literalIndex = cursor
    text += part.text
  }
  if (literalIndex < 0) return null
  return { index: literalIndex, text }
}

const requiredTypesOf = (layout: DateTimeSegment[]): EditableSegmentType[] => {
  return editableTypesOf(layout).filter(type => type !== 'dayPeriod')
}

export const isComplete = (values: SegmentValues, layout: DateTimeSegment[]): boolean => {
  return requiredTypesOf(layout).every(type => values[type] !== undefined)
}

export const isEmpty = (values: SegmentValues, layout: DateTimeSegment[]): boolean => {
  return requiredTypesOf(layout).every(type => values[type] === undefined)
}

const readSegment = (date: Date, type: EditableSegmentType, is24HourFormat: boolean): number => {
  switch (type) {
  case 'day':
    return date.getDate()
  case 'month':
    return date.getMonth() + 1
  case 'year':
    return date.getFullYear()
  case 'hour':
    return is24HourFormat ? date.getHours() : (date.getHours() % 12 || 12)
  case 'minute':
    return date.getMinutes()
  case 'second':
    return date.getSeconds()
  case 'millisecond':
    return date.getMilliseconds()
  case 'dayPeriod':
    return date.getHours() >= 12 ? dayPeriodPm : dayPeriodAm
  }
}

export const decomposeDate = (date: Date, layout: DateTimeSegment[], is24HourFormat: boolean): SegmentValues => {
  const values: SegmentValues = {}
  for (const type of editableTypesOf(layout)) {
    values[type] = readSegment(date, type, is24HourFormat)
  }
  return values
}

const hour24Of = (hour: number | undefined, isPM: boolean | undefined): number | undefined => {
  if (hour === undefined) return undefined
  if (isPM === undefined) return hour
  return (hour % 12) + (isPM ? 12 : 0)
}

export const segmentValuesFromSegmented = (
  value: SegmentedDateTimeValue,
  is24HourFormat: boolean,
  previous: SegmentValues = {}
): SegmentValues => {
  const values: SegmentValues = {}
  if (previous.second !== undefined) values.second = previous.second
  if (previous.millisecond !== undefined) values.millisecond = previous.millisecond
  if (value.day !== undefined) values.day = value.day
  if (value.month !== undefined) values.month = value.month
  if (value.year !== undefined) values.year = value.year
  if (value.minute !== undefined) values.minute = value.minute
  const hour = hour24Of(value.hour, value.isPM)
  if (hour !== undefined) {
    if (is24HourFormat) {
      values.hour = hour
    } else {
      values.hour = hour % 12 || 12
      values.dayPeriod = hour >= 12 ? dayPeriodPm : dayPeriodAm
    }
  } else if (!is24HourFormat && value.isPM !== undefined) {
    values.dayPeriod = value.isPM ? dayPeriodPm : dayPeriodAm
  }
  return values
}

export const segmentedFromSegmentValues = (values: SegmentValues, is24HourFormat: boolean): SegmentedDateTimeValue => {
  const segmented: SegmentedDateTimeValue = {}
  if (values.day !== undefined) segmented.day = values.day
  if (values.month !== undefined) segmented.month = values.month
  if (values.year !== undefined) segmented.year = values.year
  if (values.minute !== undefined) segmented.minute = values.minute
  if (values.hour === undefined && values.dayPeriod === undefined) return segmented
  if (is24HourFormat) {
    if (values.hour !== undefined) {
      segmented.hour = values.hour
      segmented.isPM = values.hour >= 12
    }
    return segmented
  }
  const hour = values.hour === undefined ? 0 : (values.hour % 12) + (values.dayPeriod === dayPeriodPm ? 12 : 0)
  segmented.hour = hour
  segmented.isPM = values.dayPeriod === dayPeriodPm
  return segmented
}

export const composeDate = (
  values: SegmentValues,
  layout: DateTimeSegment[],
  mode: DateTimeMode,
  is24HourFormat: boolean,
  reference: Date = new Date()
): Date | null => {
  if (!isComplete(values, layout)) {
    return null
  }

  const hasDate = mode === 'date' || mode === 'dateTime'
  const hasTime = mode === 'time' || mode === 'dateTime'

  const year = hasDate ? values.year! : reference.getFullYear()
  const monthIndex = (hasDate ? values.month! : reference.getMonth() + 1) - 1
  const maxDay = DateUtils.daysInMonth(year, monthIndex)
  const day = hasDate && values.day !== undefined ? values.day : Math.min(reference.getDate(), maxDay)
  if (day < 1 || day > maxDay) return null

  let hour = 0
  if (hasTime) {
    hour = is24HourFormat
      ? values.hour!
      : (values.hour! % 12) + (values.dayPeriod === dayPeriodPm ? 12 : 0)
  }
  const minute = hasTime ? values.minute! : 0
  const second = hasTime ? values.second ?? 0 : 0
  const millisecond = hasTime ? values.millisecond ?? 0 : 0

  return new Date(year, monthIndex, day, hour, minute, second, millisecond)
}

const setSegment = (values: SegmentValues, type: EditableSegmentType, value: number | undefined): SegmentValues => {
  const next: SegmentValues = { ...values }
  if (value === undefined) {
    delete next[type]
  } else {
    next[type] = value
  }
  return next
}

export const typeDigit = (
  state: SegmentEditState,
  type: EditableSegmentType,
  digit: number,
  is24HourFormat: boolean
): { state: SegmentEditState, advance: boolean } => {
  const { min, max } = segmentBounds(type, state.values, is24HourFormat)
  const continuing = state.buffer?.type === type

  let text = (continuing ? state.buffer!.text : '') + String(digit)
  if (Number(text) > max) {
    text = String(digit)
  }
  const numeric = Number(text)

  const values = setSegment(state.values, type, numeric >= min ? numeric : undefined)
  const advance = text.length >= digitLength[type] || numeric * 10 > max

  return {
    state: { values, buffer: { type, text } },
    advance,
  }
}

export const isSegmentInputFinished = (
  edit: SegmentEditState,
  type: DateTimeSegmentType,
  is24HourFormat: boolean
): boolean => {
  if (type === 'dayPeriod') {
    return edit.values.dayPeriod !== undefined
  }
  const buffered = edit.buffer?.type === type ? edit.buffer.text : null
  const value = buffered === null ? edit.values[type] : Number(buffered)
  if (value === undefined || Number.isNaN(value)) return false
  const { max } = segmentBounds(type, edit.values, is24HourFormat)
  const text = buffered ?? String(value)
  return text.length >= digitLength[type] || value * 10 > max
}

export const stepSegment = (
  state: SegmentEditState,
  type: EditableSegmentType,
  delta: number,
  is24HourFormat: boolean
): SegmentEditState => {
  const { min, max } = segmentBounds(type, state.values, is24HourFormat)
  const current = state.values[type]

  let next: number
  if (current === undefined) {
    next = delta > 0 ? min : max
  } else {
    next = current + delta
    if (next > max) {
      next = min
    } else if (next < min) {
      next = max
    }
  }

  return { values: setSegment(state.values, type, next), buffer: null }
}

export const clearSegment = (state: SegmentEditState, type: EditableSegmentType): SegmentEditState => {
  return { values: setSegment(state.values, type, undefined), buffer: null }
}

export const setDayPeriod = (state: SegmentEditState, period: number): SegmentEditState => {
  return { values: setSegment(state.values, 'dayPeriod', period), buffer: null }
}

const formatDayPeriod = (value: number, locale: string): string => {
  const part = new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12' })
    .formatToParts(new Date(2020, 0, 1, value === dayPeriodPm ? 13 : 1))
    .find(entry => entry.type === 'dayPeriod')
  return part?.value ?? (value === dayPeriodPm ? 'PM' : 'AM')
}

type DatePlaceholders = { day: string, month: string, year: string }

const defaultDatePlaceholders: DatePlaceholders = { day: 'DD', month: 'MM', year: 'YYYY' }

const datePlaceholdersByLanguage: Record<string, DatePlaceholders> = {
  de: { day: 'TT', month: 'MM', year: 'JJJJ' },
  el: { day: 'ΗΗ', month: 'ΜΜ', year: 'ΕΕΕΕ' },
  es: { day: 'DD', month: 'MM', year: 'AAAA' },
  fr: { day: 'JJ', month: 'MM', year: 'AAAA' },
  it: { day: 'GG', month: 'MM', year: 'AAAA' },
  nl: { day: 'DD', month: 'MM', year: 'JJJJ' },
  pl: { day: 'DD', month: 'MM', year: 'RRRR' },
  pt: { day: 'DD', month: 'MM', year: 'AAAA' },
  ro: { day: 'ZZ', month: 'LL', year: 'AAAA' },
  ru: { day: 'ДД', month: 'ММ', year: 'ГГГГ' },
  tr: { day: 'GG', month: 'AA', year: 'YYYY' },
}

const datePlaceholders = (locale: string): DatePlaceholders => {
  const language = locale.toLowerCase().split('-')[0]
  return datePlaceholdersByLanguage[language] ?? defaultDatePlaceholders
}

export const segmentPlaceholder = (type: EditableSegmentType, locale: string): string => {
  switch (type) {
  case 'day':
  case 'month':
  case 'year':
    return datePlaceholders(locale)[type]
  case 'hour':
    return 'hh'
  case 'minute':
    return 'mm'
  case 'second':
    return 'ss'
  case 'millisecond':
    return 'sss'
  case 'dayPeriod':
    return formatDayPeriod(dayPeriodAm, locale)
  }
}

export const formatSegment = (
  type: EditableSegmentType,
  values: SegmentValues,
  buffer: SegmentBuffer | null,
  locale: string
): string => {
  if (type === 'dayPeriod') {
    const value = values[type]
    if (value === undefined) {
      return segmentPlaceholder(type, locale)
    }
    return formatDayPeriod(value, locale)
  }
  const raw = buffer?.type === type
    ? buffer.text
    : values[type] === undefined
      ? undefined
      : String(values[type])
  if (raw === undefined || raw.length === 0) {
    return segmentPlaceholder(type, locale)
  }
  return raw.padStart(digitLength[type], '0')
}
