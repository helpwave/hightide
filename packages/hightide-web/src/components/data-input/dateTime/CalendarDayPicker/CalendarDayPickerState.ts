import { DateUtils } from '@helpwave/hightide-utils/utils'
import type { CalendarDayPickerController } from './CalendarDayPickerController'

export type CalendarDayPickerState = CalendarDayPickerController['state']
export type CalendarDayPickerConstraints = CalendarDayPickerController['constraints']

export type CalendarDayPickerEvent =
  | { type: 'changeValue', value: Date }
  | { type: 'selectDay', date: Date }
  | { type: 'moveTo', date: Date }

function dateOnly(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function clampToRange(date: Date, start?: Date, end?: Date): Date {
  if (start && date < start) return start
  if (end && date > end) return end
  return date
}

function firstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function calendarDayPickerStateTransition(
  state: CalendarDayPickerState,
  constraints: CalendarDayPickerConstraints,
  event: CalendarDayPickerEvent
): CalendarDayPickerState {
  const start = constraints.start ? dateOnly(constraints.start) : undefined
  const end = constraints.end ? dateOnly(constraints.end) : undefined
  const isDisabled = constraints.interactionMode === 'disabled'
  const isEditable = constraints.interactionMode === 'editable'

  switch (event.type) {
  case 'changeValue':
    if (!isEditable) return state
    return { ...state, value: event.value }
  case 'selectDay': {
    if (!isEditable) return state
    if (!DateUtils.between(event.date, start, end)) return state
    const next = new Date(
      event.date.getFullYear(),
      event.date.getMonth(),
      event.date.getDate(),
      state.value.getHours(),
      state.value.getMinutes(),
      state.value.getSeconds(),
      state.value.getMilliseconds()
    )
    const displayedMonth = next.getMonth() !== state.displayedMonth.getMonth()
      ? firstDayOfMonth(next)
      : state.displayedMonth
    return { value: next, displayedMonth }
  }
  case 'moveTo': {
    if (isDisabled) return state
    const clamped = clampToRange(event.date, start, end)
    if (!DateUtils.between(clamped, start, end)) return state
    const displayedMonth = clamped.getMonth() !== state.displayedMonth.getMonth() || clamped.getFullYear() !== state.displayedMonth.getFullYear()
      ? firstDayOfMonth(clamped)
      : state.displayedMonth
    if (displayedMonth === state.displayedMonth) return state
    return { ...state, displayedMonth }
  }
  }
}
