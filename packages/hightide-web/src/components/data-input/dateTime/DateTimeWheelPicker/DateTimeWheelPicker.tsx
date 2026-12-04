import { type ComponentRef, type Ref } from 'react'
import type { DayPrecision, TimePrecision } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import type { DateWheelPickerLayout, DateWheelPickerLayoutProps } from '../DateWheelPicker'
import type { TimeWheelPickerLayout, TimeWheelPickerLayoutProps } from '../TimeWheelPicker'
import { DateTimeWheelPickerContext, useDateTimeWheelPickerContext } from './DateTimeWheelPickerContext'
import { DateTimeWheelPickerLayout, type DateTimeWheelPickerLayoutProps } from './DateTimeWheelPickerLayout'
import { DateTimeWheelPickerWheels } from './DateTimeWheelPickerWheels'
import { DateTimeWheelPickerStateManager, type DateTimeWheelPickerStateManagerProps } from './DateTimeWheelPickerStateManager'

export type DateTimeWheelPickerProps = Omit<DateTimeWheelPickerStateManagerProps, 'children'> & {
  start?: Date,
  end?: Date,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  layoutRef?: Ref<ComponentRef<typeof DateTimeWheelPickerLayout>>,
  layoutProps?: DateTimeWheelPickerLayoutProps,
  dateWheelPickerRef?: Ref<ComponentRef<typeof DateWheelPickerLayout>>,
  dateWheelPickerProps?: DateWheelPickerLayoutProps,
  timeWheelPickerRef?: Ref<ComponentRef<typeof TimeWheelPickerLayout>>,
  timeWheelPickerProps?: TimeWheelPickerLayoutProps,
}

const DateTimeWheelPickerComponent = ({
  layoutRef,
  layoutProps,
  dateWheelPickerRef,
  dateWheelPickerProps,
  timeWheelPickerRef,
  timeWheelPickerProps,
  ...props
}: DateTimeWheelPickerProps) => {

  return (
    <DateTimeWheelPickerStateManager {...props}>
      <DateTimeWheelPickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <DateTimeWheelPickerWheels
          dateWheelPickerRef={dateWheelPickerRef}
          dateWheelPickerProps={dateWheelPickerProps}
          timeWheelPickerRef={timeWheelPickerRef}
          timeWheelPickerProps={timeWheelPickerProps}
        />
      </DateTimeWheelPickerLayout>
    </DateTimeWheelPickerStateManager>
  )
}

export const DateTimeWheelPicker = Object.assign(DateTimeWheelPickerComponent, {
  StateManager: DateTimeWheelPickerStateManager,
  Layout: DateTimeWheelPickerLayout,
  Wheels: DateTimeWheelPickerWheels,
  Context: DateTimeWheelPickerContext,
  Provider: DateTimeWheelPickerContext.Provider,
  Consumer: DateTimeWheelPickerContext.Consumer,
  useContext: useDateTimeWheelPickerContext
})
