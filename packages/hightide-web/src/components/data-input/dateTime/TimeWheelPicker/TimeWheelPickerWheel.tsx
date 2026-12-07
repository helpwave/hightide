import { closestMatch } from '@helpwave/hightide-utils/utils'
import { WheelPicker } from '../../selection/WheelPicker'
import { useTimeWheelPickerContext } from './TimeWheelPickerContext'
import { toTimeWheelHour } from './TimeWheelPickerState'

const padTwoDigits = (value: number) => String(Math.round(value)).padStart(2, '0')

export type TimeWheelPickerWheelUnit = 'hour' | 'minute' | 'second' | 'millisecond'

export type TimeWheelPickerWheelProps = {
  unit: TimeWheelPickerWheelUnit,
}

export function TimeWheelPickerWheel({ unit }: TimeWheelPickerWheelProps) {
  const { state, events, config, constraints } = useTimeWheelPickerContext()
  const hasMinutes = constraints.timePrecision !== 'hour'
  const hasSeconds = constraints.timePrecision === 'second' || constraints.timePrecision === 'millisecond'
  const hasMilliseconds = constraints.timePrecision === 'millisecond'
  if ((unit === 'minute' && !hasMinutes) || (unit === 'second' && !hasSeconds) || (unit === 'millisecond' && !hasMilliseconds)) {
    return null
  }
  const values = unit === 'hour'
    ? config.hours
    : unit === 'minute'
      ? config.minutes
      : unit === 'second'
        ? config.seconds
        : config.milliseconds
  const selected = unit === 'hour'
    ? toTimeWheelHour(state.value, constraints.is24HourFormat)
    : unit === 'minute'
      ? closestMatch(values, (left, right) => Math.abs(left - state.value.getMinutes()) < Math.abs(right - state.value.getMinutes()))
      : unit === 'second'
        ? closestMatch(values, (left, right) => Math.abs(left - state.value.getSeconds()) < Math.abs(right - state.value.getSeconds()))
        : closestMatch(values, (left, right) => Math.abs(left - state.value.getMilliseconds()) < Math.abs(right - state.value.getMilliseconds()))
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={selected}
      isLooping={config.isLooping}
      interactionMode={constraints.interactionMode}
      onValueChange={(next: number | null) => {
        if (isLocked || next === null) {
          return
        }
        if (unit === 'hour') {
          events.setHour(next)
          return
        }
        if (unit === 'minute') {
          events.setMinute(next)
          return
        }
        if (unit === 'second') {
          events.setSecond(next)
          return
        }
        events.setMillisecond(next)
      }}
      onLoop={({ direction }) => {
        if (isLocked) {
          return
        }
        if (unit === 'hour') {
          events.loopHour(direction)
          return
        }
        if (unit === 'minute') {
          events.loopMinute(direction)
          return
        }
        if (unit === 'second') {
          events.loopSecond(direction)
          return
        }
        events.loopMillisecond(direction)
      }}
      options={values.map((option) => ({
        value: option,
        id: String(option),
        label: padTwoDigits(option),
      }))}
    />
  )
}
