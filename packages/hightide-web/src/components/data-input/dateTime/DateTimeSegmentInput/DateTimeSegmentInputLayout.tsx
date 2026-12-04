import clsx from 'clsx'
import type { FocusEvent, HTMLAttributes, KeyboardEvent } from 'react'
import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { PropsUtil } from '../../../../utils/propsUtil'
import { SafeGlobals } from '../../../../utils/safeGlobals'
import {
  buildSegmentLayout,
  clearSegment,
  composeDate,
  decomposeDate,
  editableTypesOf,
  formatSegment,
  isEmpty,
  segmentBounds,
  segmentedFromSegmentValues,
  segmentValuesFromSegmented,
  setDayPeriod,
  stepSegment,
  timeUnitTranslationKey,
  typeDigit,
  type DateTimeSegmentType,
  type SegmentEditState,
  type SegmentValues
} from '../dateTimeSegments'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import { DateTimeSegmentInputSegment } from './DateTimeSegmentInputSegment'
import { DateTimeSegmentInputSeparator } from './DateTimeSegmentInputSeparator'

const advanceKeys = ['.', ':', '/', ',', '-', ' ']

function sameSegmentValues(left: SegmentValues, right: SegmentValues) {
  const keys = new Set<string>([...Object.keys(left), ...Object.keys(right)])
  for (const key of keys) {
    const segment = key as DateTimeSegmentType
    if (left[segment] !== right[segment]) return false
  }
  return true
}

export type DateTimeSegmentInputLayoutProps = HTMLAttributes<HTMLDivElement>

export const DateTimeSegmentInputLayout = forwardRef<HTMLDivElement, DateTimeSegmentInputLayoutProps>(function DateTimeSegmentInputLayout(
  props,
  forwardedRef
) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateTimeSegmentInputContext()
  const { locale, mode } = config
  const { dayPrecision, timePrecision, is24HourFormat } = constraints
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const layout = useMemo(
    () => buildSegmentLayout({ locale, mode, dayPrecision, timePrecision, is24HourFormat }),
    [dayPrecision, is24HourFormat, locale, mode, timePrecision]
  )
  const editableTypes = useMemo(() => editableTypesOf(layout), [layout])
  const segmentRefCallbacks = useRef(new Map<DateTimeSegmentType, (element: HTMLSpanElement | null) => void>())
  const editRef = useRef(state.edit)
  editRef.current = state.edit
  const actionsRef = useRef(events)
  actionsRef.current = events

  const registerSegment = (type: DateTimeSegmentType) => {
    const existing = segmentRefCallbacks.current.get(type)
    if (existing) return existing
    const callback = (element: HTMLSpanElement | null) => {
      const refs = config.segmentRefs.current
      if (!refs) return
      if (element) refs.set(type, element)
      else refs.delete(type)
    }
    segmentRefCallbacks.current.set(type, callback)
    return callback
  }

  useEffect(() => {
    const provided = config.editValue
    if (provided !== undefined) {
      if (editRef.current.buffer) return
      const values = segmentValuesFromSegmented(provided, is24HourFormat, editRef.current.values)
      if (sameSegmentValues(editRef.current.values, values)) return
      actionsRef.current.sync(state.value, { values, buffer: null })
      return
    }
    if (editRef.current.buffer) return
    const shown = composeDate(editRef.current.values, layout, mode, is24HourFormat, state.value ?? undefined)
    if ((shown?.getTime() ?? null) === (state.value?.getTime() ?? null)) return
    const values = state.value ? decomposeDate(state.value, layout, is24HourFormat) : {}
    if (sameSegmentValues(editRef.current.values, values)) return
    actionsRef.current.sync(state.value, { values, buffer: null })
  }, [config.editValue, is24HourFormat, layout, mode, state.value])

  const apply = (next: SegmentEditState, isManualEdit: boolean) => {
    let value = state.value
    const yearPending = next.buffer?.type === 'year' && next.buffer.text.length < 4
    if (!yearPending) {
      const composed = composeDate(next.values, layout, mode, is24HourFormat, state.value ?? undefined)
      if (composed) value = composed
      else if (isEmpty(next.values, layout) && state.value !== null) value = null
    }
    const changed = (value?.getTime() ?? null) !== (state.value?.getTime() ?? null)
    events.setSegment(next, value, isManualEdit)
    if (config.editValue !== undefined && !changed) {
      events.editValueChange(segmentedFromSegmentValues(next.values, is24HourFormat))
    }
  }

  useLayoutEffect(() => {
    if (state.selectedSegment === null) return
    const element = config.segmentRefs.current?.get(state.selectedSegment)
    const doc = SafeGlobals.document('DateTimeSegmentInput.focusSegment')
    if (element && doc?.activeElement !== element) {
      element.focus()
    }
  }, [config.segmentRefs, state.selectedSegment])

  const neighbour = (type: DateTimeSegmentType, offset: number) => editableTypes[editableTypes.indexOf(type) + offset]

  const onSegmentKeyDown = (event: KeyboardEvent<HTMLSpanElement>, type: DateTimeSegmentType) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const target = neighbour(type, event.key === 'ArrowLeft' ? -1 : 1)
      if (target) events.changeSelectedSegment(target)
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      events.changeSelectedSegment(event.key === 'Home' ? editableTypes[0] ?? null : editableTypes[editableTypes.length - 1] ?? null)
      return
    }
    if (event.key === 'Tab') {
      const target = neighbour(type, event.shiftKey ? -1 : 1)
      if (target) {
        event.preventDefault()
        events.changeSelectedSegment(target)
      }
      return
    }
    if (constraints.interactionMode !== 'editable') return
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      apply(stepSegment(state.edit, type, event.key === 'ArrowUp' ? 1 : -1, is24HourFormat), true)
      return
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      const hasContent = state.edit.values[type] !== undefined || state.edit.buffer?.type === type
      if (hasContent) {
        apply(clearSegment(state.edit, type), false)
      } else if (event.key === 'Backspace') {
        const target = neighbour(type, -1)
        if (target) events.changeSelectedSegment(target)
      }
      return
    }
    if (type === 'dayPeriod') {
      if (event.key.toLowerCase() === 'a') {
        event.preventDefault()
        apply(setDayPeriod(state.edit, 0), true)
      } else if (event.key.toLowerCase() === 'p') {
        event.preventDefault()
        apply(setDayPeriod(state.edit, 1), true)
      }
      return
    }
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault()
      const result = typeDigit(state.edit, type, Number(event.key), is24HourFormat)
      let value = state.value
      const yearPending = result.state.buffer?.type === 'year' && result.state.buffer.text.length < 4
      if (!yearPending) {
        const composed = composeDate(result.state.values, layout, mode, is24HourFormat, state.value ?? undefined)
        if (composed) value = composed
        else if (isEmpty(result.state.values, layout) && state.value !== null) value = null
      }
      events.setSegment(result.state, value, true)
      if (config.editValue !== undefined && (value?.getTime() ?? null) === (state.value?.getTime() ?? null)) {
        events.editValueChange(segmentedFromSegmentValues(result.state.values, is24HourFormat))
      }
      return
    }
    if (advanceKeys.includes(event.key)) {
      event.preventDefault()
      const target = neighbour(type, 1)
      if (target) events.changeSelectedSegment(target)
    }
  }

  const onFieldBlur = (event: FocusEvent<HTMLDivElement>) => {
    props.onBlur?.(event)
    const field = event.currentTarget
    const nextFocus = event.relatedTarget
    if (nextFocus instanceof Node && field.contains(nextFocus)) return
    SafeGlobals.window('DateTimeSegmentInput.onFieldBlur')?.requestAnimationFrame(() => {
      const doc = SafeGlobals.document('DateTimeSegmentInput.onFieldBlur')
      if (field.contains(doc?.activeElement ?? null)) return
      const composed = composeDate(editRef.current.values, layout, mode, is24HourFormat, state.value ?? undefined)
      if (composed) {
        events.setSegment({ values: decomposeDate(composed, layout, is24HourFormat), buffer: null }, composed, false)
      } else {
        events.setSegment(editRef.current, state.value, false)
      }
      events.changeSelectedSegment(null)
      events.interactionEnd()
    })
  }

  const activeType = state.selectedSegment ?? editableTypes[0]

  return (
    <div
      {...props}
      ref={forwardedRef}
      id={config.inputId ?? props.id}
      role="group"
      onBlur={onFieldBlur}
      onMouseDown={(event) => {
        props.onMouseDown?.(event)
        if (event.target === event.currentTarget && constraints.interactionMode !== 'disabled') {
          event.preventDefault()
          if (activeType) events.changeSelectedSegment(activeType)
        }
      }}
      className={clsx('date-time-segment-input', props.className)}
      {...PropsUtil.dataAttributes.interactionStates({
        disabled: isDisabled,
        readOnly: isReadOnly,
        invalid: config.isInvalid,
        required: config.isRequired,
      })}
      {...PropsUtil.aria.interactionStates({
        disabled: isDisabled,
        readOnly: isReadOnly,
        invalid: config.isInvalid,
        required: config.isRequired,
      })}
    >
      {layout.map((segment, index) => {
        if (segment.kind === 'literal') {
          return <DateTimeSegmentInputSeparator key={`literal-${index}`} text={segment.text} />
        }
        const type = segment.type
        const bounds = segmentBounds(type, state.edit.values, is24HourFormat)
        const numericValue = state.edit.values[type]
        const display = formatSegment(type, state.edit.values, state.edit.buffer, locale)
        return (
          <DateTimeSegmentInputSegment
            key={type}
            type={type}
            display={display}
            isPlaceholder={numericValue === undefined && state.edit.buffer?.type !== type}
            isActive={type === activeType}
            isDisabled={isDisabled}
            label={type === 'dayPeriod' ? translation('dayPeriod') : translation(timeUnitTranslationKey[type], { count: 1 })}
            min={type === 'dayPeriod' ? undefined : bounds.min}
            max={type === 'dayPeriod' ? undefined : bounds.max}
            valueNow={numericValue}
            segmentRef={registerSegment(type)}
            onKeyDown={onSegmentKeyDown}
            onFocus={(focused) => {
              if (constraints.interactionMode === 'editable' && state.edit.buffer && state.edit.buffer.type !== focused) {
                events.setSegment({ ...state.edit, buffer: null }, state.value, false)
              }
              events.changeSelectedSegment(focused)
            }}
          />
        )
      })}
    </div>
  )
})
