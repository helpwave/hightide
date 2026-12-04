import { type ComponentRef, type Ref } from 'react'
import type { TimePrecision } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { TimeWheelPickerContext, useTimeWheelPickerContext } from './TimeWheelPickerContext'
import { TimeWheelPickerLayout, type TimeWheelPickerLayoutProps } from './TimeWheelPickerLayout'
import { TimeWheelPickerPeriod } from './TimeWheelPickerPeriod'
import { TimeWheelPickerSeparator } from './TimeWheelPickerSeparator'
import { TimeWheelPickerWheel } from './TimeWheelPickerWheel'
import { TimeWheelPickerStateManager, type TimeWheelPickerStateManagerProps } from './TimeWheelPickerStateManager'
import type { WheelLoopingBehaviour } from './TimeWheelPickerState'

export type TimeWheelPickerProps = Omit<TimeWheelPickerStateManagerProps, 'children'> & {
  is24HourFormat?: boolean,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  timePrecision?: TimePrecision,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  layoutRef?: Ref<ComponentRef<typeof TimeWheelPickerLayout>>,
  layoutProps?: TimeWheelPickerLayoutProps,
}

const TimeWheelPickerComponent = ({
  layoutRef,
  layoutProps,
  ...props
}: TimeWheelPickerProps) => {

  return (
    <TimeWheelPickerStateManager {...props}>
      <TimeWheelPickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <TimeWheelPickerWheel unit="hour" />
        <TimeWheelPickerSeparator symbol=":" />
        <TimeWheelPickerWheel unit="minute" />
        <TimeWheelPickerSeparator symbol=":" unit="second" />
        <TimeWheelPickerWheel unit="second" />
        <TimeWheelPickerSeparator symbol="." unit="millisecond" />
        <TimeWheelPickerWheel unit="millisecond" />
        <TimeWheelPickerPeriod />
      </TimeWheelPickerLayout>
    </TimeWheelPickerStateManager>
  )
}

export const TimeWheelPicker = Object.assign(TimeWheelPickerComponent, {
  StateManager: TimeWheelPickerStateManager,
  Layout: TimeWheelPickerLayout,
  Wheel: TimeWheelPickerWheel,
  Separator: TimeWheelPickerSeparator,
  Period: TimeWheelPickerPeriod,
  Context: TimeWheelPickerContext,
  Provider: TimeWheelPickerContext.Provider,
  Consumer: TimeWheelPickerContext.Consumer,
  useContext: useTimeWheelPickerContext
})
