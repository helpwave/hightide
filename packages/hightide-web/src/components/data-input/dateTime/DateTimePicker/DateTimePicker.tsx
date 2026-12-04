import { type ComponentRef, type Ref } from 'react'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type { CalendarDatePickerLayout, CalendarDatePickerLayoutProps, CalendarDisplayMode } from '../CalendarDatePicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import type { TimeWheelPickerLayout, TimeWheelPickerLayoutProps } from '../TimeWheelPicker'
import { DateTimePickerContext, useDateTimePickerContext } from './DateTimePickerContext'
import { DateTimePickerCalendar } from './DateTimePickerCalendar'
import { DateTimePickerContent } from './DateTimePickerContent'
import { DateTimePickerLayout, type DateTimePickerLayoutProps } from './DateTimePickerLayout'
import { DateTimePickerTime } from './DateTimePickerTime'
import { DateTimePickerStateManager, type DateTimePickerStateManagerProps } from './DateTimePickerStateManager'

export type DateTimePickerProps = Omit<DateTimePickerStateManagerProps, 'children'> & {
  mode?: DateTimeFormat,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  initialDisplay?: CalendarDisplayMode,
  layoutRef?: Ref<ComponentRef<typeof DateTimePickerLayout>>,
  layoutProps?: DateTimePickerLayoutProps,
  calendarRef?: Ref<ComponentRef<typeof CalendarDatePickerLayout>>,
  calendarProps?: CalendarDatePickerLayoutProps,
  timeRef?: Ref<ComponentRef<typeof TimeWheelPickerLayout>>,
  timeProps?: TimeWheelPickerLayoutProps,
}

const DateTimePickerComponent = ({
  layoutRef,
  layoutProps,
  calendarRef,
  calendarProps,
  timeRef,
  timeProps,
  ...props
}: DateTimePickerProps) => {

  return (
    <DateTimePickerStateManager {...props}>
      <DateTimePickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <DateTimePickerContent
          calendarRef={calendarRef}
          calendarProps={calendarProps}
          timeRef={timeRef}
          timeProps={timeProps}
        />
      </DateTimePickerLayout>
    </DateTimePickerStateManager>
  )
}

export const DateTimePicker = Object.assign(DateTimePickerComponent, {
  StateManager: DateTimePickerStateManager,
  Layout: DateTimePickerLayout,
  Content: DateTimePickerContent,
  Calendar: DateTimePickerCalendar,
  Time: DateTimePickerTime,
  Context: DateTimePickerContext,
  Provider: DateTimePickerContext.Provider,
  Consumer: DateTimePickerContext.Consumer,
  useContext: useDateTimePickerContext
})
