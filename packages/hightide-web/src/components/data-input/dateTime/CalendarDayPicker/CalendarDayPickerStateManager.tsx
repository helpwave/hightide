import { useId, useMemo } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import type { Weekday } from '@helpwave/hightide-utils/utils'
import { useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { CalendarDayPickerContext } from './CalendarDayPickerContext'
import type { CalendarDayPickerController } from './CalendarDayPickerController'
import {
  calendarDayPickerStateTransition,
  type CalendarDayPickerEvent,
  type CalendarDayPickerState
} from './CalendarDayPickerState'

export type CalendarDayPickerStateManagerProps = DOMInputStateManagerProps<CalendarDayPickerState, CalendarDayPickerEvent> & {
  displayedMonth?: Date,
  initialDisplayedMonth?: Date,
  onDisplayedMonthChange?: (displayedMonth: Date) => void,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
}

function dateOnly(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function CalendarDayPickerStateManager({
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
  start: providedStart,
  end: providedEnd,
  weekStart: weekStartOverride,
  markToday = true,
  children,
}: CalendarDayPickerStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale, startingWeekday } = useLocalization()
  const weekStart = weekStartOverride ?? startingWeekday

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? new Date(),
    onValueChange,
  })

  const [displayedMonth, setDisplayedMonth] = useControllableState({
    value: controlledDisplayedMonth,
    initialValue: initialDisplayedMonth ?? initialValue ?? controlledValue ?? new Date(),
    onValueChange: onDisplayedMonthChange,
  })

  const state = useMemo<CalendarDayPickerController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      displayedMonth,
    }
  }, [controlledState, displayedMonth, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<CalendarDayPickerController['constraints']>(() => ({
    interactionMode,
    start: providedStart ? dateOnly(providedStart) : undefined,
    end: providedEnd ? dateOnly(providedEnd) : undefined,
  }), [interactionMode, providedEnd, providedStart])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<CalendarDayPickerController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    weekStart,
    markToday,
    locale,
  }), [generatedId, id, isInvalid, isRequired, locale, markToday, weekStart])

  const events = useMemo<CalendarDayPickerController['events']>(() => {
    const run = (event: CalendarDayPickerEvent): void => {
      const nextState = calendarDayPickerStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      setDisplayedMonth(nextState.displayedMonth)
      onEventStable(event)
    }
    return {
      changeValue: (next: Date) => {
        run({ type: 'changeValue', value: next })
      },
      selectDay: (date: Date) => {
        run({ type: 'selectDay', date })
      },
      moveTo: (date: Date) => {
        run({ type: 'moveTo', date })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEventStable, setDisplayedMonth, setValue, stateRef, onInteractionEndStable])

  const contextValue = useMemo<CalendarDayPickerController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <CalendarDayPickerContext.Provider value={contextValue}>
      {children}
    </CalendarDayPickerContext.Provider>
  )
}
