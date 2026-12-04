import clsx from 'clsx'
import { useRef } from 'react'
import { DateUtils, type Weekday } from '@helpwave/hightide-utils/utils'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimePickerDialog, type DateTimePickerDialogProps } from '../DateTimePickerDialog'
import { PopUp } from '../../../layout/PopUp/PopUp'
import { useDateTimeInputContext } from './DateTimeInputContext'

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
  pickerProps?: Omit<DateTimePickerDialogProps, 'value' | 'onValueChange' | 'onInteractionEnd' | 'interactionMode' | 'mode' | 'dayPrecision' | 'timePrecision' | 'is24HourFormat'>,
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
  const toZoned = (date: Date | null) => DateUtils.toZonedDate(date, config.timeZone)
  const fromZoned = (date: Date | null) => DateUtils.fromZonedDate(date, config.timeZone)
  const zonedDialogValue = toZoned(state.dialogValue)
  const pendingValueRef = useRef<Date | null>(fromZoned(zonedDialogValue))
  pendingValueRef.current = fromZoned(zonedDialogValue)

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
        value={zonedDialogValue}
        allowRemove={allowRemove}
        onValueChange={(next: Date | null) => {
          pendingValueRef.current = fromZoned(next)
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
        start={toZoned(start ?? null) ?? undefined}
        end={toZoned(end ?? null) ?? undefined}
        weekStart={weekStart}
        markToday={markToday}
        is24HourFormat={config.is24HourFormat}
        minuteIncrement={minuteIncrement}
        secondIncrement={secondIncrement}
        millisecondIncrement={millisecondIncrement}
        dayPrecision={constraints.dayPrecision}
        timePrecision={constraints.timePrecision}
      />
    </PopUp.Panel>
  )
}
