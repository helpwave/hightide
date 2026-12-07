import { useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { DateUtils, type DateTimeFormat, type DayPrecision, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useDateTimeFormat, useLocalization } from '../../../../global-contexts/localization/forward-exports'
import {
  buildSegmentLayout,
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
  editValue?: SegmentEditState,
  initialEditValue?: SegmentEditState,
  onEditValueChange?: (editValue: SegmentEditState) => void,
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
  const { locale, timeZone: contextTimeZone } = useLocalization()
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
  const seededEditValue = useMemo<SegmentEditState>(() => {
    if (initialEditValue) return initialEditValue
    const source = initialValue ?? controlledValue ?? null
    if (!source) return { values: {}, buffer: null }
    const layout = buildSegmentLayout({ locale, mode: inferredMode, dayPrecision, timePrecision, is24HourFormat })
    return {
      values: decomposeDate(DateUtils.toZonedDate(source, timeZone), layout, is24HourFormat),
      buffer: null,
    }
  }, [controlledValue, dayPrecision, inferredMode, initialEditValue, initialValue, is24HourFormat, locale, timePrecision, timeZone])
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
    const layoutFor = (nextMode: DateTimeFormat) => buildSegmentLayout({
      locale,
      mode: nextMode,
      dayPrecision,
      timePrecision,
      is24HourFormat,
    })
    const editValueFromDate = (date: Date | null, nextMode: DateTimeFormat): SegmentEditState => {
      if (!date) return { values: {}, buffer: null }
      return {
        values: decomposeDate(DateUtils.toZonedDate(date, timeZone), layoutFor(nextMode), is24HourFormat),
        buffer: null,
      }
    }
    const dateFromEdit = (edit: SegmentEditState, current: Date | null, nextMode: DateTimeFormat): Date | null => {
      const { values } = edit
      const hasDate = values.year !== undefined || values.month !== undefined || values.day !== undefined
      const hasTime = values.hour !== undefined || values.minute !== undefined || values.dayPeriod !== undefined
      if (!hasDate && !hasTime) return null
      const zoned = current ? DateUtils.toZonedDate(current, timeZone) : null
      const seeded = zoned ? decomposeDate(zoned, layoutFor(nextMode), is24HourFormat) : {}
      const merged: SegmentValues = hasDate ? { ...values } : {
        ...seeded,
        hour: values.hour ?? seeded.hour,
        minute: values.minute ?? seeded.minute,
        dayPeriod: values.dayPeriod ?? seeded.dayPeriod,
      }
      if (zoned) {
        if (merged.second === undefined) merged.second = zoned.getSeconds()
        if (merged.millisecond === undefined) merged.millisecond = zoned.getMilliseconds()
      }
      if (hasDate && nextMode !== 'date') {
        if (merged.hour === undefined) {
          merged.hour = is24HourFormat ? 0 : 12
          if (!is24HourFormat && merged.dayPeriod === undefined) merged.dayPeriod = 0
        }
        if (merged.minute === undefined) merged.minute = 0
      }
      const wall = composeDate(merged, layoutFor(nextMode), nextMode, is24HourFormat, zoned ?? new Date())
      if (!wall) return null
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
      changeMode: (nextMode: DateTimeFormat, next: Date | null) => {
        const pinned = pinDate(next, nextMode)
        run({ type: 'changeMode', mode: nextMode, value: pinned, editValue: editValueFromDate(pinned, nextMode) })
      },
      interactionEnd: () => {
        const current = stateRef.current
        const next = dateFromEdit(current.editValue, current.value, current.mode)
        const value = next ?? current.value
        run({ type: 'syncFromEdit', value, editValue: editValueFromDate(value, current.mode) })
        onInteractionEndStable()
      },
    }
  }, [constraintsRef, dayPrecision, fixedTime, is24HourFormat, locale, onEventStable, onInteractionEndStable, setDialogValue, setEditValue, setIsOpen, setMode, setValue, stateRef, timePrecision, timeZone])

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
