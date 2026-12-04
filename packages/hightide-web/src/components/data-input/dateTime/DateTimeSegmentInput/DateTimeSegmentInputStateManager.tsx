import { useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import type { DateTimeFormat, DayPrecision, SegmentedDateTimeValue, TimePrecision } from '@helpwave/hightide-utils/utils'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import { useLocalization } from '../../../../global-contexts/localization/forward-exports'
import { buildSegmentLayout, decomposeDate, editableTypesOf, type DateTimeSegmentType, type SegmentEditState } from '../dateTimeSegments'
import { DateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import type { DateTimeSegmentInputController } from './DateTimeSegmentInputController'
import {
  dateTimeSegmentInputStateTransition,
  type DateTimeSegmentInputEvent,
  type DateTimeSegmentInputState
} from './DateTimeSegmentInputState'

export type DateTimeSegmentInputStateManagerProps = DOMInputStateManagerProps<DateTimeSegmentInputState, DateTimeSegmentInputEvent> & {
  edit?: SegmentEditState,
  initialEdit?: SegmentEditState,
  onEditChange?: (edit: SegmentEditState) => void,
  selectedSegment?: DateTimeSegmentType | null,
  initialSelectedSegment?: DateTimeSegmentType | null,
  onSelectedSegmentChange?: (selectedSegment: DateTimeSegmentType | null) => void,
  locale?: string,
  is24HourFormat?: boolean,
  mode?: DateTimeFormat,
  dayPrecision?: DayPrecision,
  timePrecision?: TimePrecision,
  editValue?: SegmentedDateTimeValue,
  onEditValueChange?: (editValue: SegmentedDateTimeValue) => void,
}

export function DateTimeSegmentInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  edit: controlledEdit,
  initialEdit,
  onEditChange,
  selectedSegment: controlledSelectedSegment,
  initialSelectedSegment,
  onSelectedSegmentChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  locale: localeOverride,
  is24HourFormat: is24HourFormatOverride,
  mode = 'date',
  dayPrecision = 'day',
  timePrecision = 'minute',
  editValue,
  onEditValueChange,
  children,
}: DateTimeSegmentInputStateManagerProps) {
  const generatedId = useId()
  const segmentRefs = useRef(new Map<DateTimeSegmentType, HTMLSpanElement>())
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onEventStable = useStableEvent(onEvent)
  const onEditValueChangeStable = useStableEvent(onEditValueChange)
  const { locale: contextLocale, is24HourFormat: contextIs24HourFormat } = useLocalization()
  const locale = localeOverride ?? contextLocale
  const is24HourFormat = is24HourFormatOverride ?? contextIs24HourFormat ?? true
  const segmentLayout = useMemo(
    () => buildSegmentLayout({ locale, mode, dayPrecision, timePrecision, is24HourFormat }),
    [dayPrecision, is24HourFormat, locale, mode, timePrecision]
  )
  const segments = useMemo(() => editableTypesOf(segmentLayout), [segmentLayout])
  const resolvedInitialValue = initialValue ?? controlledValue ?? null

  const [value, setValue] = useControllableState<Date | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })
  const [edit, setEdit] = useControllableState<SegmentEditState>({
    value: controlledEdit,
    initialValue: initialEdit ?? {
      values: resolvedInitialValue ? decomposeDate(resolvedInitialValue, segmentLayout, is24HourFormat) : {},
      buffer: null,
    },
    onValueChange: onEditChange,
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
      edit,
      selectedSegment,
    }
  }, [controlledState, edit, selectedSegment, value])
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
    editValue,
    segmentRefs,
  }), [editValue, generatedId, id, isInvalid, isRequired, locale, mode])

  const events = useMemo<DateTimeSegmentInputController['events']>(() => {
    const run = (event: DateTimeSegmentInputEvent) => {
      const current = stateRef.current
      const nextState = dateTimeSegmentInputStateTransition(current, constraintsRef.current, event)
      stateRef.current = nextState
      if (nextState.value !== current.value) setValue(nextState.value)
      if (nextState.edit !== current.edit) setEdit(nextState.edit)
      if (nextState.selectedSegment !== current.selectedSegment) setSelectedSegment(nextState.selectedSegment)
      onEventStable(event)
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
      editValueChange: (next: SegmentedDateTimeValue) => {
        onEditValueChangeStable?.(next)
      },
      interactionEnd: onInteractionEndStable,
    }
  }, [constraintsRef, onEditValueChangeStable, onEventStable, onInteractionEndStable, setEdit, setSelectedSegment, setValue, stateRef])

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
