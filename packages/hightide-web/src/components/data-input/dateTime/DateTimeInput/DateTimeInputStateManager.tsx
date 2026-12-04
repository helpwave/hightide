import { useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { DateUtils, type DateTimeFormat, type DayPrecision, type SegmentedDateTimeValue, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useDateTimeFormat, useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { DateTimeInputContext } from './DateTimeInputContext'
import type { DateTimeInputController, DateTimeInputIds } from './DateTimeInputController'
import {
  dateTimeInputStateTransition,
  type DateTimeInputEvent,
  type DateTimeInputState
} from './DateTimeInputState'

export type DateTimeInputStateManagerProps = DOMInputStateManagerProps<DateTimeInputState, DateTimeInputEvent> & {
  dialogValue?: Date | null,
  initialDialogValue?: Date | null,
  onDialogValueChange?: (dialogValue: Date | null) => void,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  mode?: DateTimeFormat,
  initialMode?: DateTimeFormat,
  onModeChange?: (mode: DateTimeFormat) => void,
  defaultMode?: DateTimeFormat,
  editValue?: SegmentedDateTimeValue,
  initialEditValue?: SegmentedDateTimeValue,
  onEditValueChange?: (editValue: SegmentedDateTimeValue) => void,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  timeZone?: string,
  is24HourFormat?: boolean,
  fixedTime?: Date | null,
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
  timeZone: timeZoneOverride,
  is24HourFormat: is24HourFormatOverride,
  fixedTime: fixedTimeOverride,
  children,
}: DateTimeInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const onModeChangeStable = useStableEvent(onModeChange)
  const onEditValueChangeStable = useStableEvent(onEditValueChange)
  const { timeZone: contextTimeZone } = useLocalization()
  const { is24HourFormat: contextIs24HourFormat } = useDateTimeFormat()
  const timeZone = timeZoneOverride ?? contextTimeZone
  const is24HourFormat = is24HourFormatOverride ?? contextIs24HourFormat
  const anchorRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const ids = useMemo<DateTimeInputIds>(() => ({
    popup: `date-time-input-popup-${generatedId}`,
    label: `date-time-input-label-${generatedId}`,
  }), [generatedId])
  const fixedTime = useMemo(
    () => fixedTimeOverride ?? new Date(1970, 0, 1, 23, 59, 59, 999),
    [fixedTimeOverride]
  )
  const inferredMode = useMemo<DateTimeFormat>(() => {
    if (initialMode) return initialMode
    if (!initialValue) return defaultMode
    const zoned = DateUtils.toZonedDate(initialValue, timeZone)
    const matchesFixedTime = DateUtils.sameTime(zoned, fixedTime, true, true)
    return matchesFixedTime ? defaultMode : 'dateTime'
  }, [defaultMode, fixedTime, initialMode, initialValue, timeZone])

  const [value, setValue] = useControllableState<Date | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const seededEditValue = useMemo<SegmentedDateTimeValue>(() => {
    if (initialEditValue) return initialEditValue
    const source = initialValue ?? controlledValue ?? null
    if (!source) return {}
    return DateUtils.toSegmentedDateTimeValue(DateUtils.toZonedDate(source, timeZone), true)
  }, [controlledValue, initialEditValue, initialValue, timeZone])
  const [editValue, setEditValue] = useControllableState<SegmentedDateTimeValue>({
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
  const [mode, setMode] = useControllableState<DateTimeFormat>({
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
    timeZone,
    is24HourFormat,
    fixedTime,
    ids,
    anchorRef,
    actionsRef,
  }), [actionsRef, anchorRef, fixedTime, generatedId, id, ids, is24HourFormat, isInvalid, isRequired, timeZone])

  const events = useMemo<DateTimeInputController['events']>(() => {
    const pinDate = (next: Date | null, nextMode: DateTimeFormat): Date | null => {
      if (next == null || nextMode !== 'date') return next
      const zoned = DateUtils.toZonedDate(next, timeZone)
      return DateUtils.fromZonedDate(DateUtils.withTime(zoned, fixedTime), timeZone)
    }
    const sameDate = (left: Date | null, right: Date | null): boolean => {
      if (left === right) return true
      if (!left || !right) return false
      return left.getTime() === right.getTime()
    }
    const sameEdit = (left: SegmentedDateTimeValue, right: SegmentedDateTimeValue): boolean => {
      return left.day === right.day
        && left.month === right.month
        && left.year === right.year
        && left.hour === right.hour
        && left.minute === right.minute
        && left.isPM === right.isPM
    }
    const editValueFromDate = (date: Date | null): SegmentedDateTimeValue => {
      if (!date) return {}
      return DateUtils.toSegmentedDateTimeValue(DateUtils.toZonedDate(date, timeZone), true)
    }
    const dateFromEdit = (segments: SegmentedDateTimeValue, current: Date | null, nextMode: DateTimeFormat): Date | null => {
      const hasDate = segments.year !== undefined || segments.month !== undefined || segments.day !== undefined
      const hasTime = segments.hour !== undefined || segments.minute !== undefined || segments.isPM !== undefined
      if (!hasDate && !hasTime) return null
      const zoned = DateUtils.toZonedDate(current, timeZone)
      const seeded = zoned ? DateUtils.toSegmentedDateTimeValue(zoned, true) : {}
      const merged = hasDate ? segments : {
        ...seeded,
        hour: segments.hour ?? seeded.hour,
        minute: segments.minute ?? seeded.minute,
        isPM: segments.isPM ?? seeded.isPM,
      }
      const wall = DateUtils.fromSegmentedDateTimeValue(merged, true)
      if (!wall) return null
      if (zoned) {
        wall.setSeconds(zoned.getSeconds(), zoned.getMilliseconds())
      }
      return pinDate(DateUtils.fromZonedDate(wall, timeZone), nextMode)
    }
    const run = (event: DateTimeInputEvent) => {
      const current = stateRef.current
      const nextState = dateTimeInputStateTransition(current, constraintsRef.current, event)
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
        run({ type: 'change', value: pinned, editValue: editValueFromDate(pinned) })
      },
      changeEdit: (next: SegmentedDateTimeValue) => {
        run({ type: 'changeEdit', editValue: next })
      },
      open: () => {
        run({ type: 'open' })
      },
      close: () => {
        run({ type: 'close' })
      },
      changeMode: (nextMode: DateTimeFormat, next: Date | null) => {
        const pinned = pinDate(next, nextMode)
        run({ type: 'changeMode', mode: nextMode, value: pinned, editValue: editValueFromDate(pinned) })
      },
      interactionEnd: () => {
        const current = stateRef.current
        const next = dateFromEdit(current.editValue, current.value, current.mode)
        const value = next ?? current.value
        run({ type: 'syncFromEdit', value, editValue: editValueFromDate(value) })
        onInteractionEndStable()
      },
    }
  }, [constraintsRef, fixedTime, onEventStable, onInteractionEndStable, setDialogValue, setEditValue, setIsOpen, setMode, setValue, stateRef, timeZone])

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
