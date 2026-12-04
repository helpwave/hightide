import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { DateTimeWheelPickerContext } from './DateTimeWheelPickerContext'
import type { DateTimeWheelPickerController } from './DateTimeWheelPickerController'
import {
  dateTimeWheelPickerStateTransition,
  type DateTimeWheelPickerEvent,
  type DateTimeWheelPickerOptions,
  type DateTimeWheelPickerState
} from './DateTimeWheelPickerState'

export type DateTimeWheelPickerStateManagerProps =
  DOMInputStateManagerProps<DateTimeWheelPickerState, DateTimeWheelPickerEvent> &
  DateTimeWheelPickerOptions

export function DateTimeWheelPickerStateManager({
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
  start,
  end,
  isLooping,
  loopingBehaviour,
  is24HourFormat,
  minuteIncrement,
  secondIncrement,
  millisecondIncrement,
  dayPrecision = 'day',
  timePrecision = 'minute',
  children,
}: DateTimeWheelPickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const state = useMemo<DateTimeWheelPickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<DateTimeWheelPickerController['constraints']>(() => ({
    interactionMode,
    start,
    end,
    is24HourFormat,
    loopingBehaviour,
    dayPrecision,
    timePrecision,
  }), [dayPrecision, end, interactionMode, is24HourFormat, loopingBehaviour, start, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<DateTimeWheelPickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    isLooping,
    minuteIncrement,
    secondIncrement,
    millisecondIncrement,
  }), [generatedId, id, isInvalid, isLooping, isRequired, millisecondIncrement, minuteIncrement, secondIncrement])

  const events = useMemo<DateTimeWheelPickerController['events']>(() => {
    const run = (event: DateTimeWheelPickerEvent) => {
      const nextState = dateTimeWheelPickerStateTransition(stateRef.current, constraintsRef.current, event)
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

  const contextValue = useMemo<DateTimeWheelPickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateTimeWheelPickerContext.Provider value={contextValue}>
      {children}
    </DateTimeWheelPickerContext.Provider>
  )
}
