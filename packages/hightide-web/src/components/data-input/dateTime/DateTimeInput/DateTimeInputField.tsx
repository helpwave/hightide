import type { ComponentRef, Ref } from 'react'
import { DateTimeSegmentInput, type DateTimeSegmentInputProps } from '../DateTimeSegmentInput'
import { useDateTimeInputContext } from './DateTimeInputContext'

export type DateTimeInputFieldProps = Omit<DateTimeSegmentInputProps, 'value' | 'onValueChange' | 'onInteractionEnd' | 'interactionMode' | 'mode' | 'dayPrecision' | 'timePrecision' | 'onEditValueChange'> & {
  fieldRef?: Ref<ComponentRef<typeof DateTimeSegmentInput.Layout>>,
}

export function DateTimeInputField({ fieldRef, ...props }: DateTimeInputFieldProps) {
  const { state, events, config, constraints } = useDateTimeInputContext()

  return (
    <DateTimeSegmentInput
      {...props}
      layoutRef={fieldRef}
      value={state.value}
      onEditValueChange={events.changeEdit}
      mode={state.mode}
      dayPrecision={constraints.dayPrecision}
      timePrecision={constraints.timePrecision}
      interactionMode={constraints.interactionMode}
      isInvalid={config.isInvalid}
      isRequired={config.isRequired}
      id={config.inputId}
      onValueChange={(next: Date | null) => {
        if ((next?.getTime() ?? null) === (state.value?.getTime() ?? null)) return
        events.changeValue(next)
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
