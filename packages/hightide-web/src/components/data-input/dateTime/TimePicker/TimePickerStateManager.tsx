import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { range, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useDateTimeFormat } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { TimePickerContext } from './TimePickerContext'
import type { TimePickerController } from './TimePickerController'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from './TimePickerOptions'
import {
  defaultTimePickerMillisecondIncrement,
  defaultTimePickerMinuteIncrement,
  defaultTimePickerPrecision,
  defaultTimePickerSecondIncrement,
  timePickerStateTransition,
  type TimePickerEvent,
  type TimePickerState
} from './TimePickerState'

const stepped = (length: number, step: number) => range(length).filter((value) => value % step === 0)

const minuteStep: Record<TimePickerMinuteIncrement, number> = {
  '1min': 1,
  '5min': 5,
  '10min': 10,
  '15min': 15,
  '30min': 30,
}

const secondStep: Record<TimePickerSecondIncrement, number> = {
  '1s': 1,
  '5s': 5,
  '10s': 10,
  '15s': 15,
  '30s': 30,
}

const millisecondStep: Record<TimePickerMillisecondIncrement, number> = {
  '1ms': 1,
  '5ms': 5,
  '10ms': 10,
  '25ms': 25,
  '50ms': 50,
  '100ms': 100,
  '250ms': 250,
  '500ms': 500,
}

export type TimePickerStateManagerProps = DOMInputStateManagerProps<TimePickerState, TimePickerEvent> & {
  is24HourFormat?: boolean,
  timePrecision?: TimePrecision,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
}

export function TimePickerStateManager({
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
  timePrecision = defaultTimePickerPrecision,
  minuteIncrement = defaultTimePickerMinuteIncrement,
  secondIncrement = defaultTimePickerSecondIncrement,
  millisecondIncrement = defaultTimePickerMillisecondIncrement,
  children,
}: TimePickerStateManagerProps) {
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

  const state = useMemo<TimePickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<TimePickerController['constraints']>(() => ({
    interactionMode,
    is24HourFormat,
    timePrecision,
  }), [interactionMode, is24HourFormat, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<TimePickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    hours: is24HourFormat ? range(24) : range(12),
    minutes: stepped(60, minuteStep[minuteIncrement]),
    seconds: stepped(60, secondStep[secondIncrement]),
    milliseconds: stepped(1000, millisecondStep[millisecondIncrement]),
  }), [generatedId, id, is24HourFormat, isInvalid, isRequired, millisecondIncrement, minuteIncrement, secondIncrement])

  const events = useMemo<TimePickerController['events']>(() => {
    const run = (event: TimePickerEvent) => {
      const nextState = timePickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setHours: (hour: number) => {
        run({ type: 'setHours', hour })
      },
      setMinutes: (minute: number) => {
        run({ type: 'setMinutes', minute })
      },
      setSeconds: (second: number) => {
        run({ type: 'setSeconds', second })
      },
      setMilliseconds: (millisecond: number) => {
        run({ type: 'setMilliseconds', millisecond })
      },
      setPeriod: (period: 'am' | 'pm') => {
        run({ type: 'setPeriod', period })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<TimePickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <TimePickerContext.Provider value={contextValue}>
      {children}
    </TimePickerContext.Provider>
  )
}
