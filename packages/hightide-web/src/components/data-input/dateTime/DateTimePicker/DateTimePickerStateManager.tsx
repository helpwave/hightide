import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useDateTimeFormat, useLocalization } from '../../../../global-contexts/localization/forward-exports'
import type { CalendarDisplayMode } from '../CalendarDatePicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimePickerContext } from './DateTimePickerContext'
import type { DateTimePickerController } from './DateTimePickerController'
import {
  dateTimePickerStateTransition,
  type DateTimePickerEvent,
  type DateTimePickerState
} from './DateTimePickerState'

export type DateTimePickerStateManagerProps = DOMInputStateManagerProps<DateTimePickerState, DateTimePickerEvent> & {
  mode?: DateTimeFormat,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  initialDisplay?: CalendarDisplayMode,
}

export function DateTimePickerStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  mode = 'dateTime',
  start,
  end,
  weekStart,
  markToday,
  is24HourFormat: is24HourFormatOverride,
  minuteIncrement,
  secondIncrement,
  millisecondIncrement,
  dayPrecision = 'day',
  timePrecision = 'minute',
  initialDisplay,
  children,
}: DateTimePickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale } = useLocalization()
  const { is24HourFormat: contextIs24HourFormat } = useDateTimeFormat()
  const is24HourFormat = is24HourFormatOverride ?? contextIs24HourFormat

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const state = useMemo<DateTimePickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<DateTimePickerController['constraints']>(() => ({
    interactionMode,
    is24HourFormat,
    start,
    end,
    dayPrecision,
    timePrecision,
  }), [dayPrecision, end, interactionMode, is24HourFormat, start, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<DateTimePickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    mode,
    weekStart,
    markToday,
    minuteIncrement,
    secondIncrement,
    millisecondIncrement,
    initialDisplay,
    locale,
  }), [generatedId, id, initialDisplay, isInvalid, isRequired, locale, markToday, millisecondIncrement, minuteIncrement, mode, secondIncrement, weekStart])

  const events = useMemo<DateTimePickerController['events']>(() => {
    const run = (event: DateTimePickerEvent) => {
      const nextState = dateTimePickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setValue: (next: Date) => {
        run({ type: 'setValue', value: next })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<DateTimePickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateTimePickerContext.Provider value={contextValue}>
      {children}
    </DateTimePickerContext.Provider>
  )
}
