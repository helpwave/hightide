import clsx from 'clsx'
import type { ComponentRef, ReactNode, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { CalendarDayPicker, type CalendarDayPickerLayoutProps } from '../CalendarDayPicker'
import { calendarDayPickerStateTransition, type CalendarDayPickerState } from '../CalendarDayPicker/CalendarDayPickerState'
import { YearMonthPicker, type YearMonthPickerLayoutProps } from '../YearMonthPicker'
import { useCalendarDatePickerContext } from './CalendarDatePickerContext'

export type CalendarDatePickerBodyProps = {
  time?: ReactNode,
  yearMonthPickerRef?: Ref<ComponentRef<typeof YearMonthPicker.Layout>>,
  yearMonthPickerProps?: YearMonthPickerLayoutProps,
  calendarDayPickerRef?: Ref<ComponentRef<typeof CalendarDayPicker.Layout>>,
  calendarDayPickerProps?: CalendarDayPickerLayoutProps,
}

export function CalendarDatePickerBody({
  time,
  yearMonthPickerRef,
  yearMonthPickerProps,
  calendarDayPickerRef,
  calendarDayPickerProps,
}: CalendarDatePickerBodyProps) {
  const { state, events, config, constraints } = useCalendarDatePickerContext()
  const isYearMonthShown = state.displayMode === 'yearMonth'
  const isDayShown = state.displayMode === 'day'
  const isTimeShown = state.displayMode === 'time'

  return (
    <>
      <YearMonthPicker.StateManager
        value={state.value}
        onValueChange={(next: Date) => {
          events.pickYearMonth(next)
        }}
        interactionMode={constraints.interactionMode}
        isInvalid={config.isInvalid}
        isRequired={config.isRequired}
        start={constraints.start}
        end={constraints.end}
      >
        <YearMonthPicker.Layout
          {...yearMonthPickerProps}
          ref={ReactUtils.assingRefsBuilder([yearMonthPickerRef])}
          className={clsx('calendar-date-picker-content', yearMonthPickerProps?.className)}
          hidden={!isYearMonthShown}
          aria-hidden={!isYearMonthShown}
        >
          <YearMonthPicker.MonthWheel />
          <YearMonthPicker.YearWheel />
        </YearMonthPicker.Layout>
      </YearMonthPicker.StateManager>
      <div
        className="calendar-date-picker-content calendar-date-picker-time"
        hidden={!isTimeShown}
        aria-hidden={!isTimeShown}
      >
        {time}
      </div>
      <CalendarDayPicker.StateManager
        value={state.value}
        displayedMonth={state.displayedMonth}
        interactionMode={constraints.interactionMode}
        isInvalid={config.isInvalid}
        isRequired={config.isRequired}
        start={constraints.start}
        end={constraints.end}
        weekStart={config.weekStart}
        markToday={config.markToday}
        onEvent={(event) => {
          const currentDayState: CalendarDayPickerState = {
            value: state.value,
            displayedMonth: state.displayedMonth,
          }
          const nextDayState = calendarDayPickerStateTransition(currentDayState, {
            interactionMode: constraints.interactionMode,
            start: constraints.start,
            end: constraints.end,
          }, event)
          if (nextDayState.value !== currentDayState.value) {
            events.setDayState(nextDayState.value, nextDayState.displayedMonth)
            return
          }
          if (nextDayState.displayedMonth !== currentDayState.displayedMonth) {
            events.setDisplayedMonth(nextDayState.displayedMonth)
          }
        }}
      >
        <CalendarDayPicker.Layout
          {...calendarDayPickerProps}
          ref={ReactUtils.assingRefsBuilder([calendarDayPickerRef])}
          className={clsx('calendar-date-picker-content', calendarDayPickerProps?.className)}
          hidden={!isDayShown}
          aria-hidden={!isDayShown}
        >
          <CalendarDayPicker.Header />
          <CalendarDayPicker.Grid />
        </CalendarDayPicker.Layout>
      </CalendarDayPicker.StateManager>
    </>
  )
}
