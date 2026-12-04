import { type ComponentRef, type ReactNode, type Ref } from 'react'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type { DateWheelPickerLayoutProps } from '../DateWheelPicker'
import type { DateWheelPickerLayout } from '../DateWheelPicker/DateWheelPickerLayout'
import type { TimeWheelPickerLayoutProps, WheelLoopingBehaviour } from '../TimeWheelPicker'
import type { TimeWheelPickerLayout } from '../TimeWheelPicker/TimeWheelPickerLayout'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimePickerDialogContext, useDateTimePickerDialogContext } from './DateTimePickerDialogContext'
import { DateTimePickerDialogActions, type DateTimePickerDialogActionsProps } from './DateTimePickerDialogActions'
import { DateTimePickerDialogBody, type DateTimePickerDialogBodyProps } from './DateTimePickerDialogBody'
import { DateTimePickerDialogHeader, type DateTimePickerDialogHeaderProps } from './DateTimePickerDialogHeader'
import { DateTimePickerDialogLayout, type DateTimePickerDialogLayoutProps } from './DateTimePickerDialogLayout'
import { DateTimePickerDialogStateManager, type DateTimePickerDialogStateManagerProps } from './DateTimePickerDialogStateManager'

export type DateTimePickerDialogProps = Omit<DateTimePickerDialogStateManagerProps, 'children'> & {
  allowRemove?: boolean,
  mode?: DateTimeFormat,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  label?: ReactNode,
  labelId?: string,
  layoutRef?: Ref<ComponentRef<typeof DateTimePickerDialogLayout>>,
  layoutProps?: DateTimePickerDialogLayoutProps,
  headerRef?: Ref<ComponentRef<typeof DateTimePickerDialogHeader>>,
  headerProps?: DateTimePickerDialogHeaderProps,
  bodyRef?: Ref<ComponentRef<typeof DateTimePickerDialogBody>>,
  bodyProps?: DateTimePickerDialogBodyProps,
  actionsRef?: Ref<ComponentRef<typeof DateTimePickerDialogActions>>,
  actionsProps?: DateTimePickerDialogActionsProps,
  dateWheelPickerRef?: Ref<ComponentRef<typeof DateWheelPickerLayout>>,
  dateWheelPickerProps?: DateWheelPickerLayoutProps,
  timeWheelPickerRef?: Ref<ComponentRef<typeof TimeWheelPickerLayout>>,
  timeWheelPickerProps?: TimeWheelPickerLayoutProps,
}

const DateTimePickerDialogComponent = ({
  layoutRef,
  layoutProps,
  headerRef,
  headerProps,
  bodyRef,
  bodyProps,
  actionsRef,
  actionsProps,
  dateWheelPickerRef,
  dateWheelPickerProps,
  timeWheelPickerRef,
  timeWheelPickerProps,
  ...props
}: DateTimePickerDialogProps) => {
  return (
    <DateTimePickerDialogStateManager {...props}>
      <DateTimePickerDialogLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <DateTimePickerDialogHeader
          ref={ReactUtils.assingRefsBuilder([headerRef])}
          {...headerProps}
        />
        <DateTimePickerDialogBody
          ref={ReactUtils.assingRefsBuilder([bodyRef])}
          dateWheelPickerRef={dateWheelPickerRef}
          dateWheelPickerProps={dateWheelPickerProps}
          timeWheelPickerRef={timeWheelPickerRef}
          timeWheelPickerProps={timeWheelPickerProps}
          {...bodyProps}
        />
        <DateTimePickerDialogActions
          ref={ReactUtils.assingRefsBuilder([actionsRef])}
          {...actionsProps}
        />
      </DateTimePickerDialogLayout>
    </DateTimePickerDialogStateManager>
  )
}

export const DateTimePickerDialog = Object.assign(DateTimePickerDialogComponent, {
  StateManager: DateTimePickerDialogStateManager,
  Layout: DateTimePickerDialogLayout,
  Header: DateTimePickerDialogHeader,
  Body: DateTimePickerDialogBody,
  Actions: DateTimePickerDialogActions,
  Context: DateTimePickerDialogContext,
  Provider: DateTimePickerDialogContext.Provider,
  Consumer: DateTimePickerDialogContext.Consumer,
  useContext: useDateTimePickerDialogContext
})
