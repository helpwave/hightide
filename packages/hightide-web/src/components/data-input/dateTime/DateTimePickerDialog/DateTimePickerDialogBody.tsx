import clsx from 'clsx'
import type { ComponentRef, HTMLAttributes, Ref } from 'react'
import { forwardRef } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { DateWheelPicker, type DateWheelPickerLayoutProps } from '../DateWheelPicker'
import { TimeWheelPicker, type TimeWheelPickerLayoutProps } from '../TimeWheelPicker'
import { useDateTimePickerDialogChrome, useDateTimePickerDialogContext } from './DateTimePickerDialogContext'

export type DateTimePickerDialogBodyProps = HTMLAttributes<HTMLDivElement> & {
  dateWheelPickerRef?: Ref<ComponentRef<typeof DateWheelPicker.Layout>>,
  dateWheelPickerProps?: DateWheelPickerLayoutProps,
  timeWheelPickerRef?: Ref<ComponentRef<typeof TimeWheelPicker.Layout>>,
  timeWheelPickerProps?: TimeWheelPickerLayoutProps,
}

export const DateTimePickerDialogBody = forwardRef<HTMLDivElement, DateTimePickerDialogBodyProps>(function DateTimePickerDialogBody({
  dateWheelPickerRef,
  dateWheelPickerProps,
  timeWheelPickerRef,
  timeWheelPickerProps,
  ...props
}, forwardedRef) {
  const { state, events, config, constraints } = useDateTimePickerDialogContext()
  const { isSplit, pairRef } = useDateTimePickerDialogChrome()
  const isDateShown = config.mode !== 'time' && (!isSplit || state.step === 'date')
  const isTimeShown = config.mode !== 'date' && (!isSplit || state.step === 'time')

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([forwardedRef, pairRef])}
      className={clsx('date-time-picker-dialog-pair', props.className)}
    >
      {isDateShown && (
        <DateWheelPicker.StateManager
          value={state.pickerValue}
          onValueChange={(next: Date) => {
            events.pick(next)
          }}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          start={config.start}
          end={config.end}
          isLooping={config.isLooping}
          loopingBehaviour={config.loopingBehaviour}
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
      )}
      {isTimeShown && (
        <TimeWheelPicker.StateManager
          value={state.pickerValue}
          onValueChange={(next: Date) => {
            events.pick(next)
          }}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          isLooping={config.isLooping}
          loopingBehaviour={config.loopingBehaviour}
          is24HourFormat={config.is24HourFormat}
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
      )}
    </div>
  )
})
