import { useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { hourCycleOf, type DateTimeMode, type DayPrecision, type TimePrecision } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useLocalization, useLocalizedDateTimeFormatter } from '../../../../global-contexts/localization/forward-exports'
import { SafeGlobals } from '../../../../utils/safeGlobals'
import {
  buildSegmentLayout,
  clampSegmentDay,
  clearSegment,
  composeDate,
  decomposeDate,
  editableTypesOf,
  formatSegment,
  isEmpty,
  segmentPlaceholder,
  setDayPeriod,
  stepSegment,
  typeDigit,
  type DateTimeSegmentType,
  type SegmentEditState,
  type SegmentValues
} from '../dateTimeSegments'
import { DateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import type { DateTimeSegmentInputController } from './DateTimeSegmentInputController'
import {
  dateTimeSegmentInputStateTransition,
  type DateTimeSegmentInputEvent,
  type DateTimeSegmentInputState
} from './DateTimeSegmentInputState'

const advanceKeys = ['.', ':', '/', ',', '-', ' ']

const sameSegmentValues = (left: SegmentValues, right: SegmentValues) => {
  const keys = new Set<string>([...Object.keys(left), ...Object.keys(right)])
  for (const key of keys) {
    const segment = key as DateTimeSegmentType
    if (left[segment] !== right[segment]) return false
  }
  return true
}

const enteredText = (display: string, text: string, placeholder: string) => {
  if (display !== placeholder) return text
  if (text.startsWith(placeholder)) return text.slice(placeholder.length)
  if (text.endsWith(placeholder)) return text.slice(0, text.length - placeholder.length)
  return text
}

export type DateTimeSegmentInputStateManagerProps = DOMInputStateManagerProps<DateTimeSegmentInputState, DateTimeSegmentInputEvent> & {
  editValue?: SegmentEditState,
  initialEditValue?: SegmentEditState,
  onEditValueChange?: (editValue: SegmentEditState) => void,
  selectedSegment?: DateTimeSegmentType | null,
  initialSelectedSegment?: DateTimeSegmentType | null,
  onSelectedSegmentChange?: (selectedSegment: DateTimeSegmentType | null) => void,
  locale?: string,
  mode?: DateTimeMode,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
}

export function DateTimeSegmentInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  editValue: controlledEditValue,
  initialEditValue,
  onEditValueChange,
  selectedSegment: controlledSelectedSegment,
  initialSelectedSegment,
  onSelectedSegmentChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  locale: localeOverride,
  mode = 'date',
  dayPrecision = 'day',
  timePrecision = 'minute',
  children,
}: DateTimeSegmentInputStateManagerProps) {
  const generatedId = useId()
  const segmentRefs = useRef<Record<DateTimeSegmentType, HTMLElement | null>>({
    year: null,
    month: null,
    day: null,
    dayPeriod: null,
    hour: null,
    minute: null,
    second: null,
    millisecond: null
  })
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const { locale: contextLocale } = useLocalization()
  const locale = localeOverride ?? contextLocale
  const timeFormat = useLocalizedDateTimeFormatter({ type: 'absolute', shown: 'time' })
  const is24HourFormat = hourCycleOf(timeFormat) === '24h'
  const segmentLayout = useMemo(
    () => buildSegmentLayout({ locale, mode, dayPrecision, timePrecision, timeFormat }),
    [dayPrecision, locale, mode, timeFormat, timePrecision]
  )
  const segments = useMemo(() => editableTypesOf(segmentLayout), [segmentLayout])
  const resolvedInitialValue = initialValue ?? controlledValue ?? null

  const [value, setValue] = useControllableState<Date | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const [editValue, setEditValue] = useControllableState<SegmentEditState>({
    value: controlledEditValue,
    initialValue: initialEditValue ?? {
      values: resolvedInitialValue ? decomposeDate(resolvedInitialValue, segmentLayout, is24HourFormat) : {},
      buffer: null,
    },
    onValueChange: onEditValueChange,
  })
  const [selectedSegment, setSelectedSegment] = useControllableState<DateTimeSegmentType | null>({
    value: controlledSelectedSegment,
    initialValue: initialSelectedSegment ?? null,
    onValueChange: onSelectedSegmentChange,
  })

  const state = useMemo<DateTimeSegmentInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
      editValue,
      selectedSegment,
    }
  }, [controlledState, editValue, selectedSegment, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<DateTimeSegmentInputController['constraints']>(() => ({
    interactionMode,
    dayPrecision,
    timePrecision,
    is24HourFormat,
    segments,
  }), [dayPrecision, interactionMode, is24HourFormat, segments, timePrecision])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<DateTimeSegmentInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    locale,
    mode,
    segmentLayout,
    segmentRefs,
  }), [generatedId, id, isInvalid, isRequired, locale, mode, segmentLayout])
  const configRef = useUpdatingValueRef(config)
  const segmentLayoutRef = useUpdatingValueRef(segmentLayout)

  const events = useMemo<DateTimeSegmentInputController['events']>(() => {
    const run = (event: DateTimeSegmentInputEvent) => {
      const current = stateRef.current
      const nextState = dateTimeSegmentInputStateTransition(current, constraintsRef.current, event)
      stateRef.current = nextState
      if (nextState.value !== current.value) setValue(nextState.value)
      if (nextState.editValue !== current.editValue) setEditValue(nextState.editValue)
      if (nextState.selectedSegment !== current.selectedSegment) setSelectedSegment(nextState.selectedSegment)
      onEventStable(event)
    }

    const isSegmentElement = (target: EventTarget | null) => {
      if (!(target instanceof Node)) return false
      return Object.values(segmentRefs.current).some(element => element !== null && (element === target || element.contains(target)))
    }

    const commitEdit = (next: SegmentEditState, isManualEdit: boolean) => {
      const current = stateRef.current
      const { mode: currentMode } = configRef.current
      const { is24HourFormat: currentIs24HourFormat } = constraintsRef.current
      const layout = segmentLayoutRef.current
      let nextValue = current.value
      const yearPending = next.buffer?.type === 'year' && next.buffer.text.length < 4
      if (!yearPending) {
        const composed = composeDate(next.values, layout, currentMode, currentIs24HourFormat, current.value ?? undefined)
        if (composed) nextValue = composed
        else if (isEmpty(next.values, layout) && current.value !== null) nextValue = null
      }
      run({ type: 'setSegment', edit: next, value: nextValue, isManualEdit })
    }

    const neighbour = (type: DateTimeSegmentType, offset: number) => {
      const editable = constraintsRef.current.segments
      return editable[editable.indexOf(type) + offset]
    }

    const replaceSegmentText = (type: DateTimeSegmentType, text: string) => {
      const current = stateRef.current
      const { locale: currentLocale } = configRef.current
      const { is24HourFormat: currentIs24HourFormat } = constraintsRef.current
      if (type === 'dayPeriod') {
        const normalized = text.trim().toLowerCase()
        if (normalized.startsWith('p')) commitEdit(setDayPeriod(current.editValue, 1), true)
        else if (normalized.startsWith('a')) commitEdit(setDayPeriod(current.editValue, 0), true)
        return
      }
      const display = formatSegment(type, current.editValue.values, current.editValue.buffer, currentLocale)
      const placeholder = segmentPlaceholder(type, currentLocale)
      const digits = enteredText(display, text, placeholder).replace(/\D/g, '')
      let next: SegmentEditState = { values: clearSegment(current.editValue, type).values, buffer: null }
      for (const digit of digits) {
        next = typeDigit(next, type, Number(digit), currentIs24HourFormat).state
      }
      commitEdit(next, digits.length > 0)
    }

    return {
      changeValue: (next: Date | null) => {
        run({ type: 'changeValue', value: next })
      },
      setSegment: (nextEdit: SegmentEditState, nextValue: Date | null, isManualEdit: boolean) => {
        run({ type: 'setSegment', edit: nextEdit, value: nextValue, isManualEdit })
      },
      changeSelectedSegment: (nextSelectedSegment: DateTimeSegmentType | null) => {
        run({ type: 'changeSelectedSegment', selectedSegment: nextSelectedSegment })
      },
      sync: (nextValue: Date | null, nextEdit: SegmentEditState) => {
        run({ type: 'sync', value: nextValue, edit: nextEdit })
      },
      changeSegmentValue: (type: DateTimeSegmentType, text: string) => {
        if (constraintsRef.current.interactionMode !== 'editable') return
        const current = stateRef.current
        const display = formatSegment(type, current.editValue.values, current.editValue.buffer, configRef.current.locale)
        if (text === display) return
        replaceSegmentText(type, text)
      },
      segmentKeyDown: (type: DateTimeSegmentType, key: string, shiftKey: boolean) => {
        const current = stateRef.current
        const { is24HourFormat: currentIs24HourFormat, interactionMode: currentInteractionMode } = constraintsRef.current
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          const target = neighbour(type, key === 'ArrowLeft' ? -1 : 1)
          if (target) run({ type: 'changeSelectedSegment', selectedSegment: target })
          return true
        }
        if (key === 'Home' || key === 'End') {
          const editable = constraintsRef.current.segments
          const target = key === 'Home' ? editable[0] ?? null : editable[editable.length - 1] ?? null
          run({ type: 'changeSelectedSegment', selectedSegment: target })
          return true
        }
        if (key === 'Tab') {
          const target = neighbour(type, shiftKey ? -1 : 1)
          if (!target) return false
          run({ type: 'changeSelectedSegment', selectedSegment: target })
          return true
        }
        if (currentInteractionMode !== 'editable') return false
        if (key === 'ArrowUp' || key === 'ArrowDown') {
          commitEdit(stepSegment(current.editValue, type, key === 'ArrowUp' ? 1 : -1, currentIs24HourFormat), true)
          return true
        }
        if (key === 'Backspace' || key === 'Delete') {
          const hasContent = current.editValue.values[type] !== undefined || current.editValue.buffer?.type === type
          if (hasContent) {
            commitEdit(clearSegment(current.editValue, type), false)
          } else if (key === 'Backspace') {
            const target = neighbour(type, -1)
            if (target) run({ type: 'changeSelectedSegment', selectedSegment: target })
          }
          return true
        }
        if (type === 'dayPeriod') {
          if (key.toLowerCase() === 'a') {
            commitEdit(setDayPeriod(current.editValue, 0), true)
            return true
          }
          if (key.toLowerCase() === 'p') {
            commitEdit(setDayPeriod(current.editValue, 1), true)
            return true
          }
          return false
        }
        if (/^[0-9]$/.test(key)) {
          commitEdit(typeDigit(current.editValue, type, Number(key), currentIs24HourFormat).state, true)
          return true
        }
        if (advanceKeys.includes(key)) {
          const target = neighbour(type, 1)
          if (target) run({ type: 'changeSelectedSegment', selectedSegment: target })
          return true
        }
        return false
      },
      focusSegment: (type: DateTimeSegmentType) => {
        const current = stateRef.current
        if (constraintsRef.current.interactionMode === 'editable' && current.editValue.buffer && current.editValue.buffer.type !== type) {
          run({
            type: 'setSegment',
            edit: { ...current.editValue, buffer: null },
            value: current.value,
            isManualEdit: false,
          })
        }
        run({ type: 'changeSelectedSegment', selectedSegment: type })
      },
      blurSegment: (relatedTarget: EventTarget | null) => {
        if (isSegmentElement(relatedTarget)) return
        SafeGlobals.window('DateTimeSegmentInput.blurSegment')?.requestAnimationFrame(() => {
          const doc = SafeGlobals.document('DateTimeSegmentInput.blurSegment')
          if (isSegmentElement(doc?.activeElement ?? null)) return
          const current = stateRef.current
          const layout = segmentLayoutRef.current
          const { mode: currentMode } = configRef.current
          const { is24HourFormat: currentIs24HourFormat } = constraintsRef.current
          const validatedValues = clampSegmentDay(current.editValue.values)
          const composed = composeDate(validatedValues, layout, currentMode, currentIs24HourFormat, current.value ?? undefined)
          if (composed) {
            run({
              type: 'setSegment',
              edit: { values: decomposeDate(composed, layout, currentIs24HourFormat), buffer: null },
              value: composed,
              isManualEdit: false,
            })
          } else {
            const edit = sameSegmentValues(validatedValues, current.editValue.values)
              ? current.editValue
              : { values: validatedValues, buffer: null }
            run({ type: 'setSegment', edit, value: current.value, isManualEdit: false })
          }
          run({ type: 'changeSelectedSegment', selectedSegment: null })
          onInteractionEndStable()
        })
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [configRef, constraintsRef, onEventStable, onInteractionEndStable, segmentLayoutRef, setEditValue, setSelectedSegment, setValue, stateRef])

  useLayoutEffect(() => {
    if (state.selectedSegment === null) return
    const element = segmentRefs.current[state.selectedSegment]
    const doc = SafeGlobals.document('DateTimeSegmentInput.focusSegment')
    if (element && doc?.activeElement !== element) {
      element.focus()
    }
  }, [state.selectedSegment])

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
    const values = controlledValue ? decomposeDate(controlledValue, segmentLayout, is24HourFormat) : {}
    if (sameSegmentValues(current.editValue.values, values)) return
    events.sync(controlledValue, { values, buffer: null })
  }, [controlledEditValue, controlledState, controlledValue, controlledValueTime, events, is24HourFormat, segmentLayout, stateRef])

  const contextValue = useMemo<DateTimeSegmentInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <DateTimeSegmentInputContext.Provider value={contextValue}>
      {children}
    </DateTimeSegmentInputContext.Provider>
  )
}
