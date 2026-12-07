import { equalSizeGroups, range } from './array'
import type { DurationJSON } from './duration'

const dateTimeModes = ['date', 'time', 'dateTime'] as const
export type DateTimeMode = typeof dateTimeModes[number]

export type DayPrecision = 'year' | 'month' | 'day'
export type TimePrecision = 'hour' | 'minute' | 'second' | 'millisecond'

const timesInSeconds = {
  second: 1,
  minute: 60,
  hour: 3600,
  day: 86400,
  week: 604800,
  monthImprecise: 2629800,
  yearImprecise: 31557600,
} as const


const monthsList = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] as const
export type Month = typeof monthsList[number]

const weekDayList = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const
export type Weekday = typeof weekDayList[number]

const calendarTypeValues = ['Gregorian'] as const
export type CalendarType = (typeof calendarTypeValues)[number]
const allowedCalendarTypeValues: ReadonlySet<string> = new Set(calendarTypeValues)
function isCalendarTypeValue(value: unknown): value is CalendarType {
  if (typeof value !== 'string') return false
  return allowedCalendarTypeValues.has(value)
}

export const CalendarTypeUtils = {
  array: calendarTypeValues,
  set: allowedCalendarTypeValues,
  typeCheck: isCalendarTypeValue,
}

const changeDuration = (date: Date, duration: Partial<DurationJSON>, isAdding?: boolean): Date => {
  const {
    years = 0,
    months = 0,
    days = 0,
    hours = 0,
    minutes = 0,
    seconds = 0,
    milliseconds = 0,
  } = duration

  if (years < 0) {
    console.error(`Range error years must be greater than 0: received ${years}`)
    return new Date(date)
  }
  if (months < 0 || months > 11) {
    console.error(`Range error month must be 0 <= month <= 11: received ${months}`)
    return new Date(date)
  }
  if (days < 0) {
    console.error(`Range error days must be greater than 0: received ${days}`)
    return new Date(date)
  }
  if (hours < 0 || hours > 23) {
    console.error(`Range error hours must be 0 <= hours <= 23: received ${hours}`)
    return new Date(date)
  }
  if (minutes < 0 || minutes > 59) {
    console.error(`Range error minutes must be 0 <= minutes <= 59: received ${minutes}`)
    return new Date(date)
  }
  if (seconds < 0 || seconds > 59) {
    console.error(`Range error seconds must be 0 <= seconds <= 59: received ${seconds}`)
    return new Date(date)
  }
  if (milliseconds < 0) {
    console.error(`Range error seconds must be greater than 0: received ${milliseconds}`)
    return new Date(date)
  }

  const multiplier = isAdding ? 1 : -1

  const newDate = new Date(date)

  newDate.setFullYear(newDate.getFullYear() + multiplier * years)

  newDate.setMonth(newDate.getMonth() + multiplier * months)

  newDate.setDate(newDate.getDate() + multiplier * days)

  newDate.setHours(newDate.getHours() + multiplier * hours)

  newDate.setMinutes(newDate.getMinutes() + multiplier * minutes)

  newDate.setSeconds(newDate.getSeconds() + multiplier * seconds)

  newDate.setMilliseconds(newDate.getMilliseconds() + multiplier * milliseconds)

  return newDate
}

const addDuration = (date: Date, duration: Partial<DurationJSON>): Date => {
  return changeDuration(date, duration, true)
}

const subtractDuration = (date: Date, duration: Partial<DurationJSON>): Date => {
  return changeDuration(date, duration, false)
}

const between = (value: Date, startDate?: Date, endDate?: Date): boolean => {
  if (startDate && endDate) {
    console.assert(startDate <= endDate)
    return startDate <= value && value <= endDate
  } else if (startDate) {
    return startDate <= value
  } else if (endDate) {
    return endDate >= value
  } else {
    return true
  }
}

const equalDate = (date1: Date, date2: Date) => {
  return date1.getFullYear() === date2.getFullYear()
    && date1.getMonth() === date2.getMonth()
    && date1.getDate() === date2.getDate()
}

const isLastMillisecondOfDay = (date: Date): boolean => {
  const next = new Date(date.getTime() + 1)
  return !equalDate(date, next)
}

const daysInMonth = (year: number, monthIndex: number): number => {
  return new Date(year, monthIndex + 1, 0).getDate()
}

const monthsForYear = (year: number, minTimestamp?: number, maxTimestamp?: number): number[] => {
  return range(12).filter((month) => {
    const monthStart = new Date(year, month, 1).getTime()
    const monthEnd = new Date(year, month + 1, 0).getTime()
    const isAfterStart = minTimestamp === undefined || monthEnd >= minTimestamp
    const isBeforeEnd = maxTimestamp === undefined || monthStart <= maxTimestamp
    return isAfterStart && isBeforeEnd
  })
}

const withYearMonth = (date: Date, year: number, month: number): Date => {
  const next = new Date(date)
  const lastDay = daysInMonth(year, month)
  next.setFullYear(year, month, Math.min(date.getDate(), lastDay))
  return next
}

const withDateParts = (date: Date, year: number, month: number, day: number): Date => {
  const next = new Date(date)
  const lastDay = daysInMonth(year, month)
  next.setFullYear(year, month, Math.min(day, lastDay))
  return next
}

const monthBounds = (start: Date, end: Date): { minTimestamp: number, maxTimestamp: number } => {
  return {
    minTimestamp: new Date(start.getFullYear(), start.getMonth(), 1).getTime(),
    maxTimestamp: new Date(end.getFullYear(), end.getMonth() + 1, 0).getTime(),
  }
}

const yearsBetween = (start: Date, end: Date): number[] => {
  return range([start.getFullYear(), end.getFullYear()], { exclusiveEnd: false })
}


const sameTime = (a: Date, b: Date, compareSeconds: boolean = false, compareMilliseconds: boolean = false): boolean => {
  if (a.getHours() !== b.getHours() || a.getMinutes() !== b.getMinutes()) {
    return false
  }
  if (compareSeconds && a.getSeconds() !== b.getSeconds()) {
    return false
  }
  if (compareMilliseconds && a.getMilliseconds() !== b.getMilliseconds()) {
    return false
  }
  return true
}

const withTime = (datePart: Date, timePart: Date): Date => {
  const out = new Date(datePart)
  out.setHours(
    timePart.getHours(),
    timePart.getMinutes(),
    timePart.getSeconds(),
    timePart.getMilliseconds()
  )
  return out
}

const fixedTime = new Date(Date.UTC(1970, 0, 1, 23, 59, 59, 999))

const hasFixedTime = (date: Date): boolean => {
  return date.getUTCHours() === fixedTime.getUTCHours()
    && date.getUTCMinutes() === fixedTime.getUTCMinutes()
    && date.getUTCSeconds() === fixedTime.getUTCSeconds()
    && date.getUTCMilliseconds() === fixedTime.getUTCMilliseconds()
}

const withFixedTime = (date: Date): Date => {
  const next = new Date(date)
  next.setUTCHours(
    fixedTime.getUTCHours(),
    fixedTime.getUTCMinutes(),
    fixedTime.getUTCSeconds(),
    fixedTime.getUTCMilliseconds()
  )
  return next
}

const weeksForCalenderMonth = (date: Date, weekStart: Weekday, weeks: number = 6) => {
  const month = date.getMonth()
  const year = date.getFullYear()

  const dayList: Date[] = []
  let currentDate = new Date(year, month, 1)
  const weekStartIndex = weekDayList.indexOf(weekStart)

  while (currentDate.getDay() !== weekStartIndex) {
    currentDate = subtractDuration(currentDate, { days: 1 })
  }

  while (dayList.length < 7 * weeks) {
    const date = new Date(currentDate)
    date.setHours(date.getHours(), date.getMinutes())
    dayList.push(date)
    currentDate = addDuration(currentDate, { days: 1 })
  }

  return equalSizeGroups(dayList, 7)
}

const toInputString = (date: Date, format: DateTimeMode, timePrecision: TimePrecision = 'minute', isLocalTime: boolean = true) => {
  const pad = (n: number, l = 2) => String(n).padStart(l, '0')

  const parts = isLocalTime
    ? {
      y: date.getFullYear(),
      m: date.getMonth() + 1,
      d: date.getDate(),
      h: date.getHours(),
      min: date.getMinutes(),
      s: date.getSeconds(),
      ms: date.getMilliseconds()
    }
    : {
      y: date.getUTCFullYear(),
      m: date.getUTCMonth() + 1,
      d: date.getUTCDate(),
      h: date.getUTCHours(),
      min: date.getUTCMinutes(),
      s: date.getUTCSeconds(),
      ms: date.getUTCMilliseconds()
    }

  const dateStr = `${pad(parts.y, 4)}-${pad(parts.m)}-${pad(parts.d)}`

  let timeStr = pad(parts.h)

  if (timePrecision !== 'hour') {
    timeStr += `:${pad(parts.min)}`
  }

  if (timePrecision === 'second' || timePrecision === 'millisecond') {
    timeStr += `:${pad(parts.s)}`
  }

  if (timePrecision === 'millisecond') {
    timeStr += `.${pad(parts.ms, 3)}`
  }

  switch (format) {
  case 'date':
    return dateStr
  case 'time':
    return timeStr
  case 'dateTime':
    return `${dateStr}T${timeStr}`
  }
}

function tryParseDate(dateValue: Date | string | number | undefined | null): Date | null {
  if (!dateValue) return null
  if (dateValue instanceof Date) return dateValue
  if (typeof dateValue === 'string' || typeof dateValue === 'number') {
    const parsed = new Date(dateValue)
    return isNaN(parsed.getTime()) ? null : parsed
  }
  return null
}

function normalizeToDateOnly(date: Date): Date {
  const normalized = new Date(date)
  normalized.setHours(0, 0, 0, 0)
  return normalized
}

function normalizeDatetime(dateTime: Date): Date {
  const normalized = new Date(dateTime)
  normalized.setSeconds(0, 0)
  return normalized
}

export type SegmentedDateTimeValue = {
  day?: number,
  month?: number,
  year?: number,
  hour?: number,
  minute?: number,
  isPM?: boolean,
}

const hourOnClock = (hour: number | undefined, isPM: boolean | undefined): number => {
  if (hour === undefined) return 0
  if (isPM === undefined) return hour
  const normalized = hour % 12
  return isPM ? normalized + 12 : normalized
}

const toSegmentedDateTimeValue = (date: Date, isLocalTime: boolean = true): SegmentedDateTimeValue => {
  const day = isLocalTime ? date.getDate() : date.getUTCDate()
  const month = (isLocalTime ? date.getMonth() : date.getUTCMonth()) + 1
  const year = isLocalTime ? date.getFullYear() : date.getUTCFullYear()
  const hour = isLocalTime ? date.getHours() : date.getUTCHours()
  const minute = isLocalTime ? date.getMinutes() : date.getUTCMinutes()
  return {
    day,
    month,
    year,
    hour,
    minute,
    isPM: hour >= 12,
  }
}

const fromSegmentedDateTimeValue = (value: SegmentedDateTimeValue, isLocalTime: boolean = true): Date | null => {
  if (value.year === undefined || value.month === undefined || value.day === undefined) return null
  const monthIndex = value.month - 1
  const day = Math.min(value.day, daysInMonth(value.year, monthIndex))
  const hour = hourOnClock(value.hour, value.isPM)
  const minute = value.minute ?? 0
  if (isLocalTime) {
    return new Date(value.year, monthIndex, day, hour, minute, 0, 0)
  }
  return new Date(Date.UTC(value.year, monthIndex, day, hour, minute, 0, 0))
}

export const DateUtils = {
  monthsList,
  weekDayList,
  equalDate,
  isLastMillisecondOfDay,
  daysInMonth,
  monthsForYear,
  withYearMonth,
  withDateParts,
  monthBounds,
  yearsBetween,
  sameTime,
  withTime,
  fixedTime,
  hasFixedTime,
  withFixedTime,
  addDuration,
  subtractDuration,
  between,
  weeksForCalenderMonth,
  timesInSeconds,
  toInputString,
  tryParseDate,
  toOnlyDate: normalizeToDateOnly,
  toDateTimeOnly: normalizeDatetime,
  toSegmentedDateTimeValue,
  fromSegmentedDateTimeValue,
}