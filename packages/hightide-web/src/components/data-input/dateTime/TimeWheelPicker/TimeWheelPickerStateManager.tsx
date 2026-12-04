import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { range, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useDateTimeFormat } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { TimeWheelPickerContext } from './TimeWheelPickerContext'
import type { TimeWheelPickerController } from './TimeWheelPickerController'
import {
  defaultTimeWheelMillisecondIncrement,
  defaultTimeWheelMinuteIncrement,
  defaultTimeWheelPrecision,
  defaultTimeWheelSecondIncrement,
  defaultWheelLoopingBehaviour,
  timeWheelMillisecondStep,
  timeWheelMinuteStep,
  timeWheelPickerStateTransition,
  timeWheelSecondStep,
  type TimeWheelPickerEvent,
  type TimeWheelPickerState,
  type WheelLoopingBehaviour
} from './TimeWheelPickerState'

const stepped = (length: number, step: number) => range(length).filter((value) => value % step === 0)

export type TimeWheelPickerStateManagerProps = DOMInputStateManagerProps<TimeWheelPickerState, TimeWheelPickerEvent> & {
  is24HourFormat?: boolean,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  timePrecision?: TimePrecision,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
}

export function TimeWheelPickerStateManager({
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
  is24HourFormat: is24HourFormatOverride,
  isLooping = true,
  loopingBehaviour = defaultWheelLoopingBehaviour,
  timePrecision = defaultTimeWheelPrecision,
  minuteIncrement = defaultTimeWheelMinuteIncrement,
  secondIncrement = defaultTimeWheelSecondIncrement,
  millisecondIncrement = defaultTimeWheelMillisecondIncrement,
  children,
}: TimeWheelPickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { is24HourFormat: contextIs24HourFormat } = useDateTimeFormat()
  const is24HourFormat = is24HourFormatOverride ?? contextIs24HourFormat

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const state = useMemo<TimeWheelPickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<TimeWheelPickerController['constraints']>(() => ({
    interactionMode,
    is24HourFormat,
    loopingBehaviour,
    timePrecision,
  }), [interactionMode, is24HourFormat, loopingBehaviour, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<TimeWheelPickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    isLooping,
    hours: is24HourFormat ? range(24) : range(12).map((hour) => hour + 1),
    minutes: stepped(60, timeWheelMinuteStep[minuteIncrement]),
    seconds: stepped(60, timeWheelSecondStep[secondIncrement]),
    milliseconds: stepped(1000, timeWheelMillisecondStep[millisecondIncrement]),
  }), [generatedId, id, is24HourFormat, isInvalid, isLooping, isRequired, millisecondIncrement, minuteIncrement, secondIncrement])

  const events = useMemo<TimeWheelPickerController['events']>(() => {
    const run = (event: TimeWheelPickerEvent) => {
      const nextState = timeWheelPickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setHour: (hour: number) => {
        run({ type: 'setHour', hour })
      },
      loopHour: (direction: 1 | -1) => {
        run({ type: 'loopHour', direction })
      },
      setMinute: (minute: number) => {
        run({ type: 'setMinute', minute })
      },
      loopMinute: (direction: 1 | -1) => {
        run({ type: 'loopMinute', direction })
      },
      setSecond: (second: number) => {
        run({ type: 'setSecond', second })
      },
      loopSecond: (direction: 1 | -1) => {
        run({ type: 'loopSecond', direction })
      },
      setMillisecond: (millisecond: number) => {
        run({ type: 'setMillisecond', millisecond })
      },
      loopMillisecond: (direction: 1 | -1) => {
        run({ type: 'loopMillisecond', direction })
      },
      setPeriod: (period: 'am' | 'pm') => {
        run({ type: 'setPeriod', period })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<TimeWheelPickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <TimeWheelPickerContext.Provider value={contextValue}>
      {children}
    </TimeWheelPickerContext.Provider>
  )
}
