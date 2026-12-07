import type { ComponentRef, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { CalendarDatePickerContext, useCalendarDatePickerContext } from './CalendarDatePickerContext'
import { CalendarDatePickerBody, type CalendarDatePickerBodyProps } from './CalendarDatePickerBody'
import { CalendarDatePickerHeader, type CalendarDatePickerHeaderProps } from './CalendarDatePickerHeader'
import { CalendarDatePickerLayout, type CalendarDatePickerLayoutProps } from './CalendarDatePickerLayout'
import type { CalendarDayPickerLayout, CalendarDayPickerLayoutProps } from '../CalendarDayPicker'
import type { YearMonthPickerLayout, YearMonthPickerLayoutProps } from '../YearMonthPicker'
import { CalendarDatePickerStateManager, type CalendarDatePickerStateManagerProps } from './CalendarDatePickerStateManager'

export type CalendarDatePickerProps = Omit<CalendarDatePickerStateManagerProps, 'children'> & {
  layoutRef?: Ref<ComponentRef<typeof CalendarDatePickerLayout>>,
  layoutProps?: CalendarDatePickerLayoutProps,
  headerRef?: Ref<ComponentRef<typeof CalendarDatePickerHeader>>,
  headerProps?: CalendarDatePickerHeaderProps,
  bodyProps?: CalendarDatePickerBodyProps,
  yearMonthPickerRef?: Ref<ComponentRef<typeof YearMonthPickerLayout>>,
  yearMonthPickerProps?: YearMonthPickerLayoutProps,
  calendarDayPickerRef?: Ref<ComponentRef<typeof CalendarDayPickerLayout>>,
  calendarDayPickerProps?: CalendarDayPickerLayoutProps,
}

const CalendarDatePickerComponent = ({
  layoutRef,
  layoutProps,
  headerRef,
  headerProps,
  bodyProps,
  yearMonthPickerRef,
  yearMonthPickerProps,
  calendarDayPickerRef,
  calendarDayPickerProps,
  ...props
}: CalendarDatePickerProps) => {
  return (
    <CalendarDatePickerStateManager {...props}>
      <CalendarDatePickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <CalendarDatePickerHeader
          ref={ReactUtils.assingRefsBuilder([headerRef])}
          hasTime={bodyProps?.time !== undefined}
          {...headerProps}
        />
        <CalendarDatePickerBody
          yearMonthPickerRef={yearMonthPickerRef}
          yearMonthPickerProps={yearMonthPickerProps}
          calendarDayPickerRef={calendarDayPickerRef}
          calendarDayPickerProps={calendarDayPickerProps}
          {...bodyProps}
        />
      </CalendarDatePickerLayout>
    </CalendarDatePickerStateManager>
  )
}

export const CalendarDatePicker = Object.assign(CalendarDatePickerComponent, {
  StateManager: CalendarDatePickerStateManager,
  Layout: CalendarDatePickerLayout,
  Header: CalendarDatePickerHeader,
  Body: CalendarDatePickerBody,
  Context: CalendarDatePickerContext,
  Provider: CalendarDatePickerContext.Provider,
  Consumer: CalendarDatePickerContext.Consumer,
  useContext: useCalendarDatePickerContext
})
