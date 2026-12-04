import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import type { Weekday } from '@helpwave/hightide-utils/utils'
import { useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { CalendarDatePickerContext } from './CalendarDatePickerContext'
import type { CalendarDatePickerController, CalendarDisplayMode } from './CalendarDatePickerController'
import {
  calendarDatePickerStateTransition,
  type CalendarDatePickerEvent,
  type CalendarDatePickerState
} from './CalendarDatePickerState'

export type CalendarDatePickerStateManagerProps = DOMInputStateManagerProps<CalendarDatePickerState, CalendarDatePickerEvent> & {
  displayedMonth?: Date,
  initialDisplayedMonth?: Date,
  onDisplayedMonthChange?: (displayedMonth: Date) => void,
  displayMode?: CalendarDisplayMode,
  initialDisplayMode?: CalendarDisplayMode,
  onDisplayModeChange?: (displayMode: CalendarDisplayMode) => void,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
}

function monthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function CalendarDatePickerStateManager({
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
  displayedMonth: controlledDisplayedMonth,
  initialDisplayedMonth,
  onDisplayedMonthChange,
  displayMode: controlledDisplayMode,
  initialDisplayMode = 'day',
  onDisplayModeChange,
  start,
  end,
  weekStart,
  markToday = true,
  children,
}: CalendarDatePickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale } = useLocalization()

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const [displayedMonth, setDisplayedMonth] = useControllableState({
    value: controlledDisplayedMonth,
    initialValue: initialDisplayedMonth ?? monthStart(initialValue ?? controlledValue ?? new Date()),
    onValueChange: onDisplayedMonthChange,
  })

  const [displayMode, setDisplayMode] = useControllableState({
    value: controlledDisplayMode,
    initialValue: initialDisplayMode,
    onValueChange: onDisplayModeChange,
  })

  const state = useMemo<CalendarDatePickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      displayedMonth,
      displayMode,
    }
  }, [controlledState, displayMode, displayedMonth, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<CalendarDatePickerController['constraints']>(() => ({
    interactionMode,
    start,
    end,
  }), [end, interactionMode, start])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<CalendarDatePickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    weekStart,
    markToday,
    locale,
  }), [generatedId, id, isInvalid, isRequired, locale, markToday, weekStart])

  const events = useMemo<CalendarDatePickerController['events']>(() => {
    const run = (event: CalendarDatePickerEvent): void => {
      const nextState = calendarDatePickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      setDisplayedMonth(nextState.displayedMonth)
      setDisplayMode(nextState.displayMode)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      setDisplayMode: (next: CalendarDisplayMode) => {
        run({ type: 'setDisplayMode', displayMode: next })
      },
      today: () => {
        run({ type: 'today' })
      },
      shiftMonth: (direction: -1 | 1) => {
        run({ type: 'shiftMonth', direction })
      },
      pickYearMonth: (next: Date) => {
        run({ type: 'pickYearMonth', value: next })
      },
      setDayState: (next: Date, nextDisplayedMonth: Date) => {
        run({ type: 'setDayState', value: next, displayedMonth: nextDisplayedMonth })
      },
      setDisplayedMonth: (next: Date) => {
        run({ type: 'setDisplayedMonth', displayedMonth: next })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setDisplayMode, setDisplayedMonth, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<CalendarDatePickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <CalendarDatePickerContext.Provider value={contextValue}>
      {children}
    </CalendarDatePickerContext.Provider>
  )
}
