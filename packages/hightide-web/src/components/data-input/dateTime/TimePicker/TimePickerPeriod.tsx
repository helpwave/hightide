import clsx from 'clsx'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { useTimePickerContext } from './TimePickerContext'
import { TimePickerTrigger } from './TimePickerTrigger'

export type TimePickerPeriodProps = HTMLAttributes<HTMLDivElement>

export const TimePickerPeriod = forwardRef<HTMLDivElement, TimePickerPeriodProps>(function TimePickerPeriod(
  props,
  forwardedRef
) {
  const { state, events, constraints } = useTimePickerContext()
  if (constraints.is24HourFormat) {
    return null
  }
  const isPM = state.value.getHours() > 11

  return (
    <div
      {...props}
      ref={forwardedRef}
      className={clsx('time-picker-value-column', props.className)}
    >
      <TimePickerTrigger onSelect={() => events.setPeriod('am')} isSelected={!isPM} label="AM" />
      <TimePickerTrigger onSelect={() => events.setPeriod('pm')} isSelected={isPM} label="PM" />
    </div>
  )
})
