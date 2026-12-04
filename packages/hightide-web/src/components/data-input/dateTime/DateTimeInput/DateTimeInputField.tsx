import type { ComponentRef, Ref } from 'react'
import { DateUtils } from '@helpwave/hightide-utils/utils'
import { DateTimeSegmentInput, type DateTimeSegmentInputProps } from '../DateTimeSegmentInput'
import { useDateTimeInputContext } from './DateTimeInputContext'

export type DateTimeInputFieldProps = Omit<DateTimeSegmentInputProps, 'value' | 'onValueChange' | 'onInteractionEnd' | 'interactionMode' | 'mode' | 'dayPrecision' | 'timePrecision' | 'is24HourFormat' | 'editValue' | 'onEditValueChange'> & {
  fieldRef?: Ref<ComponentRef<typeof DateTimeSegmentInput.Layout>>,
}

export function DateTimeInputField({ fieldRef, ...props }: DateTimeInputFieldProps) {
  const { state, events, config, constraints } = useDateTimeInputContext()
  const zonedValue = DateUtils.toZonedDate(state.value, config.timeZone)

  return (
    <DateTimeSegmentInput
      {...props}
      layoutRef={fieldRef}
      value={zonedValue}
      editValue={state.editValue}
      onEditValueChange={(next) => events.changeEdit(next)}
      mode={state.mode}
      dayPrecision={constraints.dayPrecision}
      timePrecision={constraints.timePrecision}
      is24HourFormat={config.is24HourFormat}
      interactionMode={constraints.interactionMode}
      isInvalid={config.isInvalid}
      isRequired={config.isRequired}
      id={config.inputId}
      onValueChange={(next: Date | null) => {
        const absolute = DateUtils.fromZonedDate(next, config.timeZone)
        if ((absolute?.getTime() ?? null) === (state.value?.getTime() ?? null)) return
        events.changeValue(absolute)
      }}
      onInteractionEnd={() => {
        events.close()
        if (constraints.interactionMode === 'editable') {
          events.interactionEnd()
        }
      }}
    />
  )
}
