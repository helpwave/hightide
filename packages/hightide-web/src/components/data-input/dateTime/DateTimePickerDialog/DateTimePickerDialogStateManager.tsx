import type { ReactNode } from 'react'
import { useEffect, useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import type { DateTimeFormat, DayPrecision, TimePrecision, Weekday } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimePickerDialogContext } from './DateTimePickerDialogContext'
import type { DateTimePickerDialogController, DateTimePickerDialogStep } from './DateTimePickerDialogController'
import {
  dateTimePickerDialogStateTransition,
  type DateTimePickerDialogEvent,
  type DateTimePickerDialogState
} from './DateTimePickerDialogState'

export type DateTimePickerDialogStateManagerProps = DOMInputStateManagerProps<DateTimePickerDialogState, DateTimePickerDialogEvent> & {
  pickerValue?: Date,
  initialPickerValue?: Date,
  onPickerValueChange?: (pickerValue: Date) => void,
  step?: DateTimePickerDialogStep,
  initialStep?: DateTimePickerDialogStep,
  onStepChange?: (step: DateTimePickerDialogStep) => void,
  mode?: DateTimeFormat,
  allowRemove?: boolean,
  label?: ReactNode,
  labelId?: string,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  is24HourFormat?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
}

export function DateTimePickerDialogStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  pickerValue: controlledPickerValue,
  initialPickerValue,
  onPickerValueChange,
  step: controlledStep,
  initialStep,
  onStepChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  mode = 'date',
  allowRemove = true,
  label,
  labelId,
  start,
  end,
  weekStart,
  markToday,
  isLooping,
  loopingBehaviour,
  is24HourFormat,
  minuteIncrement,
  secondIncrement,
  millisecondIncrement,
  dayPrecision = 'day',
  timePrecision = 'minute',
  children,
}: DateTimePickerDialogStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const seededValue = initialValue ?? controlledValue ?? null

  const [value, setValue] = useControllableState<Date | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const [pickerValue, setPickerValue] = useControllableState<Date>({
    value: controlledPickerValue,
    initialValue: initialPickerValue ?? seededValue ?? new Date(),
    onValueChange: onPickerValueChange,
  })
  const [step, setStep] = useControllableState<DateTimePickerDialogStep>({
    value: controlledStep,
    initialValue: initialStep ?? 'date',
    onValueChange: onStepChange,
  })

  const state = useMemo<DateTimePickerDialogController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      pickerValue,
      step,
    }
  }, [controlledState, pickerValue, step, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<DateTimePickerDialogController['constraints']>(() => ({
    interactionMode,
    dayPrecision,
    timePrecision,
  }), [dayPrecision, interactionMode, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<DateTimePickerDialogController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    mode,
    allowRemove,
    label,
    labelId,
    start,
    end,
    weekStart,
    markToday,
    isLooping,
    loopingBehaviour,
    is24HourFormat,
    minuteIncrement,
    secondIncrement,
    millisecondIncrement,
  }), [allowRemove, end, generatedId, id, is24HourFormat, isInvalid, isLooping, isRequired, label, labelId, loopingBehaviour, markToday, millisecondIncrement, minuteIncrement, mode, secondIncrement, start, weekStart])

  const valueTime = controlledValue === undefined ? undefined : controlledValue === null ? null : controlledValue.getTime()
  const previousTimeRef = useRef<number | null | undefined>(valueTime)
  useEffect(() => {
    if (controlledValue === undefined || Object.is(previousTimeRef.current, valueTime)) {
      return
    }
    previousTimeRef.current = valueTime
    if (controlledState !== undefined) {
      return
    }
    setPickerValue(controlledValue ?? stateRef.current.pickerValue)
  }, [controlledState, controlledValue, setPickerValue, stateRef, valueTime])

  const events = useMemo<DateTimePickerDialogController['events']>(() => {
    const run = (event: DateTimePickerDialogEvent) => {
      const current = stateRef.current
      const nextState = dateTimePickerDialogStateTransition(current, constraintsRef.current, event)
      if (nextState.value !== current.value) setValue(nextState.value)
      if (nextState.pickerValue !== current.pickerValue) setPickerValue(nextState.pickerValue)
      if (nextState.step !== current.step) setStep(nextState.step)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date | null) => {
        run({ type: 'changeValue', value: next })
      },
      pick: (next: Date) => {
        run({ type: 'pick', value: next })
      },
      setStep: (next: DateTimePickerDialogStep) => {
        run({ type: 'setStep', step: next })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onInteractionEndStable, onEventStable, setPickerValue, setStep, setValue, stateRef])

  const contextValue = useMemo<DateTimePickerDialogController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateTimePickerDialogContext.Provider value={contextValue}>
      {children}
    </DateTimePickerDialogContext.Provider>
  )
}
