import { useEffect, useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { DateUtils, hourCycleOf, type DateTimeFormattingFunction, type DateTimeMode, type DayPrecision, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useLocalization, useLocalizedDateTimeFormatter } from '../../../../global-contexts/localization/forward-exports'
import {
  buildSegmentLayout,
  clampSegmentDay,
  composeDate,
  decomposeDate,
  type SegmentEditState,
  type SegmentValues
} from '../dateTimeSegments'
import { DateTimeInputContext } from './DateTimeInputContext'
import type { DateTimeInputController, DateTimeInputIds } from './DateTimeInputController'
import {
  dateTimeInputStateTransition,
  type DateTimeInputEvent,
  type DateTimeInputState
} from './DateTimeInputState'

const sameSegmentEdit = (left: SegmentEditState, right: SegmentEditState): boolean => {
  if (left.buffer?.type !== right.buffer?.type || left.buffer?.text !== right.buffer?.text) return false
  const keys = new Set<keyof SegmentValues>([
    ...Object.keys(left.values),
    ...Object.keys(right.values),
  ] as (keyof SegmentValues)[])
  for (const key of keys) {
    if (left.values[key] !== right.values[key]) return false
  }
  return true
}

const editStateForDate = (
  date: Date | null,
  nextMode: DateTimeMode,
  options: {
    locale: string,
    dayPrecision: DayPrecision,
    timePrecision: TimePrecision,
    timeFormat: DateTimeFormattingFunction,
    is24HourFormat: boolean,
  }
): SegmentEditState => {
  if (!date) return { values: {}, buffer: null }
  return {
    values: decomposeDate(
      date,
      buildSegmentLayout({
        locale: options.locale,
        mode: nextMode,
        dayPrecision: options.dayPrecision,
        timePrecision: options.timePrecision,
        timeFormat: options.timeFormat,
      }),
      options.is24HourFormat
    ),
    buffer: null,
  }
}

export type DateTimeInputStateManagerProps = DOMInputStateManagerProps<DateTimeInputState, DateTimeInputEvent> & {
  dialogValue?: Date | null,
  initialDialogValue?: Date | null,
  onDialogValueChange?: (dialogValue: Date | null) => void,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  mode?: DateTimeMode,
  initialMode?: DateTimeMode,
  onModeChange?: (mode: DateTimeMode) => void,
  defaultMode?: DateTimeMode,
  editValue?: SegmentEditState,
  initialEditValue?: SegmentEditState,
  onEditValueChange?: (editValue: SegmentEditState) => void,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
}

export function DateTimeInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  dialogValue: controlledDialogValue,
  initialDialogValue,
  onDialogValueChange,
  isOpen: controlledIsOpen,
  initialIsOpen,
  onIsOpenChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  mode: controlledMode,
  initialMode,
  onModeChange,
  defaultMode = 'date',
  editValue: controlledEditValue,
  initialEditValue,
  onEditValueChange,
  dayPrecision = 'day',
  timePrecision = 'minute',
  children,
}: DateTimeInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const onModeChangeStable = useStableEvent(onModeChange)
  const onEditValueChangeStable = useStableEvent(onEditValueChange)
  const { locale } = useLocalization()
  const timeFormat = useLocalizedDateTimeFormatter({ type: 'absolute', shown: 'time' })
  const is24HourFormat = hourCycleOf(timeFormat) === '24h'
  const anchorRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const ids = useMemo<DateTimeInputIds>(() => ({
    popup: `date-time-input-popup-${generatedId}`,
    label: `date-time-input-label-${generatedId}`,
  }), [generatedId])
  const inferredMode = useMemo<DateTimeMode>(() => {
    if (initialMode) return initialMode
    if (!initialValue) return defaultMode
    if (DateUtils.hasFixedTime(initialValue)) return 'date'
    return 'dateTime'
  }, [defaultMode, initialMode, initialValue])

  const [value, setValue] = useControllableState<Date | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const seededEditValue = useMemo<SegmentEditState>(() => {
    if (initialEditValue) return initialEditValue
    const source = initialValue ?? controlledValue ?? null
    if (!source) return { values: {}, buffer: null }
    const layout = buildSegmentLayout({ locale, mode: inferredMode, dayPrecision, timePrecision, timeFormat })
    return {
      values: decomposeDate(source, layout, is24HourFormat),
      buffer: null,
    }
  }, [controlledValue, dayPrecision, inferredMode, initialEditValue, initialValue, is24HourFormat, locale, timeFormat, timePrecision])
  const [editValue, setEditValue] = useControllableState<SegmentEditState>({
    value: controlledEditValue,
    initialValue: seededEditValue,
    onValueChange: onEditValueChangeStable,
  })
  const [dialogValue, setDialogValue] = useControllableState<Date | null>({
    value: controlledDialogValue,
    initialValue: initialDialogValue ?? initialValue ?? controlledValue ?? null,
    onValueChange: onDialogValueChange,
  })
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: controlledIsOpen,
    initialValue: initialIsOpen ?? false,
    onValueChange: onIsOpenChange,
  })
  const [mode, setMode] = useControllableState<DateTimeMode>({
    value: controlledMode,
    initialValue: inferredMode,
    onValueChange: onModeChangeStable,
  })

  const state = useMemo<DateTimeInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      editValue,
      dialogValue,
      isOpen,
      mode,
    }
  }, [controlledState, dialogValue, editValue, isOpen, mode, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<DateTimeInputController['constraints']>(() => ({
    interactionMode,
    dayPrecision,
    timePrecision,
  }), [dayPrecision, interactionMode, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<DateTimeInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    is24HourFormat,
    ids,
    anchorRef,
    actionsRef,
  }), [actionsRef, anchorRef, generatedId, id, ids, is24HourFormat, isInvalid, isRequired])

  const events = useMemo<DateTimeInputController['events']>(() => {
    const pinDate = (next: Date | null, nextMode: DateTimeMode): Date | null => {
      if (next == null || nextMode !== 'date') return next
      return DateUtils.withFixedTime(next)
    }
    const sameDate = (left: Date | null, right: Date | null): boolean => {
      if (left === right) return true
      if (!left || !right) return false
      return left.getTime() === right.getTime()
    }
    const sameValues = (left: SegmentValues, right: SegmentValues): boolean => {
      const keys = new Set<keyof SegmentValues>([...Object.keys(left), ...Object.keys(right)] as (keyof SegmentValues)[])
      for (const key of keys) {
        if (left[key] !== right[key]) return false
      }
      return true
    }
    const sameEdit = (left: SegmentEditState, right: SegmentEditState): boolean => {
      return left.buffer?.type === right.buffer?.type
        && left.buffer?.text === right.buffer?.text
        && sameValues(left.values, right.values)
    }
    const layoutFor = (nextMode: DateTimeMode) => buildSegmentLayout({
      locale,
      mode: nextMode,
      dayPrecision,
      timePrecision,
      timeFormat,
    })
    const editValueFromDate = (date: Date | null, nextMode: DateTimeMode): SegmentEditState => {
      if (!date) return { values: {}, buffer: null }
      return {
        values: decomposeDate(date, layoutFor(nextMode), is24HourFormat),
        buffer: null,
      }
    }
    const dateFromEdit = (edit: SegmentEditState, current: Date | null, nextMode: DateTimeMode): Date | null => {
      const { values } = edit
      const hasDate = values.year !== undefined || values.month !== undefined || values.day !== undefined
      const hasTime = values.hour !== undefined || values.minute !== undefined || values.dayPeriod !== undefined
      if (!hasDate && !hasTime) return null
      const seeded = current ? decomposeDate(current, layoutFor(nextMode), is24HourFormat) : {}
      const merged: SegmentValues = hasDate ? { ...values } : {
        ...seeded,
        hour: values.hour ?? seeded.hour,
        minute: values.minute ?? seeded.minute,
        dayPeriod: values.dayPeriod ?? seeded.dayPeriod,
      }
      if (current) {
        if (merged.second === undefined) merged.second = current.getSeconds()
        if (merged.millisecond === undefined) merged.millisecond = current.getMilliseconds()
      }
      if (hasDate && nextMode !== 'date') {
        if (merged.hour === undefined) {
          merged.hour = is24HourFormat ? 0 : 12
          if (!is24HourFormat && merged.dayPeriod === undefined) merged.dayPeriod = 0
        }
        if (merged.minute === undefined) merged.minute = 0
      }
      const wall = composeDate(clampSegmentDay(merged), layoutFor(nextMode), nextMode, is24HourFormat, current ?? new Date())
      if (!wall) return null
      return pinDate(wall, nextMode)
    }
    const run = (event: DateTimeInputEvent) => {
      const current = stateRef.current
      const transitioned = dateTimeInputStateTransition(current, constraintsRef.current, event)
      const nextState = event.type === 'changeMode' && transitioned !== current
        ? { ...transitioned, editValue: editValueFromDate(transitioned.value, transitioned.mode) }
        : transitioned
      if (!sameDate(nextState.value, current.value)) setValue(nextState.value)
      if (!sameEdit(nextState.editValue, current.editValue)) setEditValue(nextState.editValue)
      if (!sameDate(nextState.dialogValue, current.dialogValue)) setDialogValue(nextState.dialogValue)
      if (nextState.isOpen !== current.isOpen) setIsOpen(nextState.isOpen)
      if (nextState.mode !== current.mode) setMode(nextState.mode)
      stateRef.current = nextState
      onEventStable(event)
    }
    return {
      changeValue: (next: Date | null) => {
        const pinned = pinDate(next, stateRef.current.mode)
        run({ type: 'change', value: pinned, editValue: editValueFromDate(pinned, stateRef.current.mode) })
      },
      changeEdit: (next: SegmentEditState) => {
        run({ type: 'changeEdit', editValue: next })
      },
      open: () => {
        run({ type: 'open' })
      },
      close: () => {
        run({ type: 'close' })
      },
      changeMode: (nextMode: DateTimeMode) => {
        run({ type: 'changeMode', mode: nextMode })
      },
      interactionEnd: () => {
        const current = stateRef.current
        const next = dateFromEdit(current.editValue, current.value, current.mode)
        const value = next ?? current.value
        run({ type: 'syncFromEdit', value, editValue: editValueFromDate(value, current.mode) })
        onInteractionEndStable()
      },
    }
  }, [constraintsRef, dayPrecision, is24HourFormat, locale, onEventStable, onInteractionEndStable, setDialogValue, setEditValue, setIsOpen, setMode, setValue, stateRef, timeFormat, timePrecision])

  const controlledValueTime = controlledValue === undefined ? undefined : controlledValue?.getTime() ?? null
  const previousControlledValueTimeRef = useRef(controlledValueTime)

  useEffect(() => {
    const timeChanged = !Object.is(previousControlledValueTimeRef.current, controlledValueTime)
    previousControlledValueTimeRef.current = controlledValueTime
    if (!timeChanged) return
    if (controlledState !== undefined || controlledEditValue !== undefined) return
    if (controlledValue === undefined) return
    const current = stateRef.current
    if (current.editValue.buffer) return
    const nextEdit = editStateForDate(controlledValue, current.mode, {
      locale,
      dayPrecision,
      timePrecision,
      is24HourFormat,
      timeFormat,
    })
    if (sameSegmentEdit(nextEdit, current.editValue)) return
    setEditValue(nextEdit)
  }, [controlledEditValue, controlledState, controlledValue, controlledValueTime, dayPrecision, is24HourFormat, locale, setEditValue, stateRef, timeFormat, timePrecision])

  const contextValue = useMemo<DateTimeInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateTimeInputContext.Provider value={contextValue}>
      {children}
    </DateTimeInputContext.Provider>
  )
}
