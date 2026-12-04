import type { ComponentRef, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { DateWheelPicker, type DateWheelPickerLayoutProps } from '../DateWheelPicker'
import { TimeWheelPicker, type TimeWheelPickerLayoutProps } from '../TimeWheelPicker'
import { useDateTimeWheelPickerContext } from './DateTimeWheelPickerContext'

export type DateTimeWheelPickerWheelsProps = {
  dateWheelPickerRef?: Ref<ComponentRef<typeof DateWheelPicker.Layout>>,
  dateWheelPickerProps?: DateWheelPickerLayoutProps,
  timeWheelPickerRef?: Ref<ComponentRef<typeof TimeWheelPicker.Layout>>,
  timeWheelPickerProps?: TimeWheelPickerLayoutProps,
}

export function DateTimeWheelPickerWheels({
  dateWheelPickerRef,
  dateWheelPickerProps,
  timeWheelPickerRef,
  timeWheelPickerProps,
}: DateTimeWheelPickerWheelsProps) {
  const { state, events, config, constraints } = useDateTimeWheelPickerContext()

  return (
    <>
      <DateWheelPicker.StateManager
        value={state.value}
        onValueChange={(next: Date) => {
          events.setValue(next)
        }}
        interactionMode={constraints.interactionMode}
        isInvalid={config.isInvalid}
        isRequired={config.isRequired}
        start={constraints.start}
        end={constraints.end}
        isLooping={config.isLooping}
        loopingBehaviour={constraints.loopingBehaviour}
        dayPrecision={constraints.dayPrecision}
      >
        <DateWheelPicker.Layout
          {...dateWheelPickerProps}
          ref={ReactUtils.assingRefsBuilder([dateWheelPickerRef])}
        >
          <DateWheelPicker.DayWheel />
          <DateWheelPicker.MonthWheel />
          <DateWheelPicker.YearWheel />
        </DateWheelPicker.Layout>
      </DateWheelPicker.StateManager>
      <TimeWheelPicker.StateManager
        value={state.value}
        onValueChange={(next: Date) => {
          events.setValue(next)
        }}
        interactionMode={constraints.interactionMode}
        isInvalid={config.isInvalid}
        isRequired={config.isRequired}
        is24HourFormat={constraints.is24HourFormat}
        isLooping={config.isLooping}
        loopingBehaviour={constraints.loopingBehaviour}
        minuteIncrement={config.minuteIncrement}
        secondIncrement={config.secondIncrement}
        millisecondIncrement={config.millisecondIncrement}
        timePrecision={constraints.timePrecision}
      >
        <TimeWheelPicker.Layout
          {...timeWheelPickerProps}
          ref={ReactUtils.assingRefsBuilder([timeWheelPickerRef])}
        >
          <TimeWheelPicker.Wheel unit="hour" />
          <TimeWheelPicker.Separator symbol=":" />
          <TimeWheelPicker.Wheel unit="minute" />
          <TimeWheelPicker.Separator symbol=":" unit="second" />
          <TimeWheelPicker.Wheel unit="second" />
          <TimeWheelPicker.Separator symbol="." unit="millisecond" />
          <TimeWheelPicker.Wheel unit="millisecond" />
          <TimeWheelPicker.Period />
        </TimeWheelPicker.Layout>
      </TimeWheelPicker.StateManager>
    </>
  )
}
