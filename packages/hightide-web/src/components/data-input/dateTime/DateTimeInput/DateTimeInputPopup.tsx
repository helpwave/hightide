import clsx from 'clsx'
import type { Weekday } from '@helpwave/hightide-utils/utils'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimePickerDialog, type DateTimePickerDialogProps } from '../DateTimePickerDialog'
import { PopUp } from '../../../layout/PopUp/PopUp'
import { useDateTimeInputContext } from './DateTimeInputContext'
import { useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'

export type DateTimeInputPopupProps = {
  outsideClickCloses?: boolean,
  allowRemove?: boolean,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  pickerProps?: Omit<DateTimePickerDialogProps, 'value' | 'onValueChange' | 'onInteractionEnd' | 'interactionMode' | 'mode' | 'dayPrecision' | 'timePrecision'>,
}

export function DateTimeInputPopup({
  outsideClickCloses = true,
  allowRemove = false,
  start,
  end,
  weekStart,
  markToday,
  minuteIncrement,
  secondIncrement,
  millisecondIncrement,
  pickerProps,
}: DateTimeInputPopupProps) {
  const { state, events, config, constraints } = useDateTimeInputContext()
  const pendingValueRef = useUpdatingValueRef<Date | null>(state.dialogValue)
  return (
    <PopUp.Panel
      id={config.ids.popup}
      isOpen={state.isOpen}
      anchor={config.anchorRef}
      options={{
        verticalAlignment: 'afterEnd',
        horizontalAlignment: 'center',
        gap: 4,
      }}
      outsideClickOptions={{ refs: [config.anchorRef], active: outsideClickCloses }}
      onClose={() => {
        events.close()
        if (constraints.interactionMode === 'editable') {
          events.interactionEnd()
        }
      }}
      role="dialog"
      aria-labelledby={config.ids.label}
      data-mode={state.mode}
      data-time-format={config.is24HourFormat ? '24h' : '12h'}
      className="date-time-input-dialog-popup"
    >
      <DateTimePickerDialog
        {...pickerProps}
        value={state.dialogValue}
        allowRemove={allowRemove}
        onValueChange={(next: Date | null) => {
          pendingValueRef.current = next
        }}
        onInteractionEnd={() => {
          if (constraints.interactionMode === 'editable') {
            events.changeValue(pendingValueRef.current)
            events.close()
            events.interactionEnd()
            return
          }
          events.close()
        }}
        interactionMode={constraints.interactionMode}
        layoutProps={{
          ...pickerProps?.layoutProps,
          className: clsx('date-time-input-dialog', pickerProps?.layoutProps?.className),
        }}
        bodyProps={{
          ...pickerProps?.bodyProps,
          className: clsx('date-time-input-date-time-picker', pickerProps?.layoutProps?.className, pickerProps?.bodyProps?.className),
        }}
        mode={state.mode}
        start={start}
        end={end}
        weekStart={weekStart}
        markToday={markToday}
        minuteIncrement={minuteIncrement}
        secondIncrement={secondIncrement}
        millisecondIncrement={millisecondIncrement}
        dayPrecision={constraints.dayPrecision}
        timePrecision={constraints.timePrecision}
      />
    </PopUp.Panel>
  )
}
