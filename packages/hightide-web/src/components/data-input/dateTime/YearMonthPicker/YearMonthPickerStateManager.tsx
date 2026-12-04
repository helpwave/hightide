import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { DateUtils, type DayPrecision } from '@helpwave/hightide-utils/utils'
import { useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { YearMonthPickerContext } from './YearMonthPickerContext'
import type { YearMonthPickerController } from './YearMonthPickerController'
import {
  yearMonthPickerStateTransition,
  type YearMonthPickerEvent,
  type YearMonthPickerState
} from './YearMonthPickerState'

const defaultPickerStart = DateUtils.subtractDuration(new Date(), { years: 100 })
const defaultPickerEnd = DateUtils.addDuration(new Date(), { years: 100 })

export type YearMonthPickerStateManagerProps = DOMInputStateManagerProps<YearMonthPickerState, YearMonthPickerEvent> & {
  start?: Date,
  end?: Date,
  dayPrecision?: DayPrecision,
}

export function YearMonthPickerStateManager({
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
  dayPrecision = 'day',
  children,
}: YearMonthPickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale } = useLocalization()

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const state = useMemo<YearMonthPickerController['state']>(() => {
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

  const constraints = useMemo<YearMonthPickerController['constraints']>(() => ({
    interactionMode,
    minTimestamp: bounds.minTimestamp,
    maxTimestamp: bounds.maxTimestamp,
    dayPrecision,
  }), [bounds.maxTimestamp, bounds.minTimestamp, dayPrecision, interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const months = useMemo(
    () => DateUtils.monthsForYear(state.value.getFullYear(), bounds.minTimestamp, bounds.maxTimestamp),
    [bounds.maxTimestamp, bounds.minTimestamp, state.value]
  )

  const config = useMemo<YearMonthPickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    monthNames,
    months,
    years,
  }), [generatedId, id, isInvalid, isRequired, monthNames, months, years])

  const events = useMemo<YearMonthPickerController['events']>(() => {
    const run = (event: YearMonthPickerEvent) => {
      const nextState = yearMonthPickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setMonth: (month: number) => {
        run({ type: 'setMonth', month })
      },
      setYear: (year: number) => {
        run({ type: 'setYear', year })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<YearMonthPickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <YearMonthPickerContext.Provider value={contextValue}>
      {children}
    </YearMonthPickerContext.Provider>
  )
}
