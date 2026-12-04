import type { ComponentRef, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { TimeWheelPicker, type TimeWheelPickerLayoutProps } from '../TimeWheelPicker'
import { useDateTimePickerContext } from './DateTimePickerContext'

export type DateTimePickerTimeProps = {
  layoutRef?: Ref<ComponentRef<typeof TimeWheelPicker.Layout>>,
  layoutProps?: TimeWheelPickerLayoutProps,
}

export function DateTimePickerTime({
  layoutRef,
  layoutProps,
}: DateTimePickerTimeProps) {
  const { state, events, config, constraints } = useDateTimePickerContext()

  return (
    <TimeWheelPicker.StateManager
      value={state.value}
      onValueChange={(next: Date) => {
        events.setValue(next)
      }}
      interactionMode={constraints.interactionMode}
      isInvalid={config.isInvalid}
      isRequired={config.isRequired}
      is24HourFormat={constraints.is24HourFormat}
      minuteIncrement={config.minuteIncrement}
      secondIncrement={config.secondIncrement}
      millisecondIncrement={config.millisecondIncrement}
      timePrecision={constraints.timePrecision}
    >
      <TimeWheelPicker.Layout
        {...layoutProps}
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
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
  )
}
