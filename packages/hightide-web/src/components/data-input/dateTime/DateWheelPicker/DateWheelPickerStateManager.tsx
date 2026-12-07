import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { DateUtils, type DayPrecision } from '@helpwave/hightide-utils/utils'
import { useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { WheelLoopingBehaviour } from '../TimeWheelPicker'
import { defaultWheelLoopingBehaviour } from '../TimeWheelPicker/TimeWheelPickerState'
import { DateWheelPickerContext } from './DateWheelPickerContext'
import type { DateWheelPickerController } from './DateWheelPickerController'
import {
  dateWheelPickerStateTransition,
  daysForMonth,
  type DateWheelPickerEvent,
  type DateWheelPickerState
} from './DateWheelPickerState'

const defaultPickerStart = DateUtils.subtractDuration(new Date(), { years: 100 })
const defaultPickerEnd = DateUtils.addDuration(new Date(), { years: 100 })

export type DateWheelPickerStateManagerProps = DOMInputStateManagerProps<DateWheelPickerState, DateWheelPickerEvent> & {
  start?: Date,
  end?: Date,
  isLooping?: boolean,
  loopingBehaviour?: WheelLoopingBehaviour,
  dayPrecision?: DayPrecision,
}

export function DateWheelPickerStateManager({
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
  start = defaultPickerStart,
  end = defaultPickerEnd,
  isLooping = true,
  loopingBehaviour = defaultWheelLoopingBehaviour,
  dayPrecision = 'day',
  children,
}: DateWheelPickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale } = useLocalization()

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const state = useMemo<DateWheelPickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const monthNames = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { month: 'short' })
    return Array.from({ length: 12 }, (_, index) => formatter.format(new Date(2000, index, 1)))
  }, [locale])
  const bounds = useMemo(() => DateUtils.monthBounds(start, end), [end, start])
  const years = useMemo(() => DateUtils.yearsBetween(start, end), [end, start])

  const constraints = useMemo<DateWheelPickerController['constraints']>(() => ({
    interactionMode,
    minTimestamp: bounds.minTimestamp,
    maxTimestamp: bounds.maxTimestamp,
    loopingBehaviour,
    dayPrecision,
  }), [bounds.maxTimestamp, bounds.minTimestamp, dayPrecision, interactionMode, loopingBehaviour])
  const constraintsRef = useUpdatingValueRef(constraints)

  const months = useMemo(
    () => DateUtils.monthsForYear(state.value.getFullYear(), bounds.minTimestamp, bounds.maxTimestamp),
    [bounds.maxTimestamp, bounds.minTimestamp, state.value]
  )
  const days = useMemo(
    () => daysForMonth(state.value, bounds.minTimestamp, bounds.maxTimestamp),
    [bounds.maxTimestamp, bounds.minTimestamp, state.value]
  )

  const config = useMemo<DateWheelPickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    isLooping,
    monthNames,
    months,
    years,
    days,
  }), [days, generatedId, id, isInvalid, isLooping, isRequired, monthNames, months, years])

  const events = useMemo<DateWheelPickerController['events']>(() => {
    const run = (event: DateWheelPickerEvent) => {
      const nextState = dateWheelPickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setDay: (day: number) => {
        run({ type: 'setDay', day })
      },
      setMonth: (month: number) => {
        run({ type: 'setMonth', month })
      },
      setYear: (year: number) => {
        run({ type: 'setYear', year })
      },
      loopDay: (direction: 1 | -1) => {
        run({ type: 'loopDay', direction })
      },
      loopMonth: (direction: 1 | -1) => {
        run({ type: 'loopMonth', direction })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<DateWheelPickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateWheelPickerContext.Provider value={contextValue}>
      {children}
    </DateWheelPickerContext.Provider>
  )
}
