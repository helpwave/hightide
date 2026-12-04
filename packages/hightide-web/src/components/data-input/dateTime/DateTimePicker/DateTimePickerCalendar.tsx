import type { ComponentRef, ReactNode, Ref } from 'react'
import type { TimePrecision } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { CalendarDatePicker, type CalendarDatePickerLayoutProps } from '../CalendarDatePicker'
import { useDateTimePickerContext } from './DateTimePickerContext'

function timeLabelFor(value: Date, locale: string, is24HourFormat: boolean, timePrecision: TimePrecision) {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: timePrecision === 'hour' ? undefined : '2-digit',
    second: timePrecision === 'second' || timePrecision === 'millisecond' ? '2-digit' : undefined,
    hourCycle: is24HourFormat ? 'h23' : 'h12',
  }).format(value)
}

export type DateTimePickerCalendarProps = {
  time?: ReactNode,
  layoutRef?: Ref<ComponentRef<typeof CalendarDatePicker.Layout>>,
  layoutProps?: CalendarDatePickerLayoutProps,
}

export function DateTimePickerCalendar({
  time,
  layoutRef,
  layoutProps,
}: DateTimePickerCalendarProps) {
  const { state, events, config, constraints } = useDateTimePickerContext()

  return (
    <CalendarDatePicker.StateManager
      value={state.value}
      onValueChange={(next: Date) => {
        events.setValue(next)
      }}
      initialDisplayMode={config.initialDisplay}
      isInvalid={config.isInvalid}
      interactionMode={constraints.interactionMode}
      isRequired={config.isRequired}
      start={constraints.start}
      end={constraints.end}
      weekStart={config.weekStart}
      markToday={config.markToday}
    >
      <CalendarDatePicker.Layout
        {...layoutProps}
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
      >
        <CalendarDatePicker.Header
          timeLabel={timeLabelFor(state.value, config.locale, constraints.is24HourFormat, constraints.timePrecision)}
          hasTime={time !== undefined}
        />
        <CalendarDatePicker.Body time={time} />
      </CalendarDatePicker.Layout>
    </CalendarDatePicker.StateManager>
  )
}
