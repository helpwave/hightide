import { type ComponentRef, type Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { CalendarDayPickerContext, useCalendarDayPickerContext } from './CalendarDayPickerContext'
import { CalendarDayPickerGrid } from './CalendarDayPickerGrid'
import { CalendarDayPickerHeader } from './CalendarDayPickerHeader'
import { CalendarDayPickerLayout, type CalendarDayPickerLayoutProps } from './CalendarDayPickerLayout'
import { CalendarDayPickerTrigger } from './CalendarDayPickerTrigger'
import { CalendarDayPickerStateManager, type CalendarDayPickerStateManagerProps } from './CalendarDayPickerStateManager'

export type CalendarDayPickerProps = Omit<CalendarDayPickerStateManagerProps, 'children'> & {
  layoutRef?: Ref<ComponentRef<typeof CalendarDayPickerLayout>>,
  layoutProps?: CalendarDayPickerLayoutProps,
}

const CalendarDayPickerComponent = ({
  layoutRef,
  layoutProps,
  ...props
}: CalendarDayPickerProps) => {
  return (
    <CalendarDayPickerStateManager {...props}>
      <CalendarDayPickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <CalendarDayPickerHeader />
        <CalendarDayPickerGrid />
      </CalendarDayPickerLayout>
    </CalendarDayPickerStateManager>
  )
}

export const CalendarDayPicker = Object.assign(CalendarDayPickerComponent, {
  StateManager: CalendarDayPickerStateManager,
  Layout: CalendarDayPickerLayout,
  Header: CalendarDayPickerHeader,
  Grid: CalendarDayPickerGrid,
  Trigger: CalendarDayPickerTrigger,
  Context: CalendarDayPickerContext,
  Provider: CalendarDayPickerContext.Provider,
  Consumer: CalendarDayPickerContext.Consumer,
  useContext: useCalendarDayPickerContext
})
