import type { ComponentRef, ReactNode, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useLocalizedDateTimeFormatter } from '../../../../global-contexts/localization/forward-exports'
import { CalendarDatePicker, type CalendarDatePickerLayoutProps } from '../CalendarDatePicker'
import { useDateTimePickerContext } from './DateTimePickerContext'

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
  const formatTime = useLocalizedDateTimeFormatter({ type: 'absolute', shown: 'time' })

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
          timeLabel={formatTime(state.value)}
          hasTime={time !== undefined}
        />
        <CalendarDatePicker.Body time={time} />
      </CalendarDatePicker.Layout>
    </CalendarDatePicker.StateManager>
  )
}
