import { type ComponentRef, type ReactNode, type Ref } from 'react'
import type { Weekday } from '@helpwave/hightide-utils/utils'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type {
  TimePickerMillisecondIncrement,
  TimePickerMinuteIncrement,
  TimePickerSecondIncrement
} from '../TimePicker'
import { DateTimeInputActions } from './DateTimeInputActions'
import { DateTimeInputClearActionButton } from './DateTimeInputClearActionButton'
import { DateTimeInputContext, useDateTimeInputContext } from './DateTimeInputContext'
import { DateTimeInputContainer, type DateTimeInputContainerProps } from './DateTimeInputContainer'
import { DateTimeInputDateModeActionButton } from './DateTimeInputDateModeActionButton'
import { DateTimeInputPickerPopUpActionButton } from './DateTimeInputPickerPopUpActionButton'
import { DateTimeInputField, type DateTimeInputFieldProps } from './DateTimeInputField'
import { DateTimeInputPopup, type DateTimeInputPopupProps } from './DateTimeInputPopup'
import { DateTimeInputStateManager, type DateTimeInputStateManagerProps } from './DateTimeInputStateManager'

export type DateTimeInputProps = Omit<DateTimeInputStateManagerProps, 'children'> & {
  allowRemove?: boolean,
  start?: Date,
  end?: Date,
  weekStart?: Weekday,
  markToday?: boolean,
  minuteIncrement?: TimePickerMinuteIncrement,
  secondIncrement?: TimePickerSecondIncrement,
  millisecondIncrement?: TimePickerMillisecondIncrement,
  outsideClickCloses?: boolean,
  actions?: ReactNode[],
  pickerProps?: DateTimeInputPopupProps['pickerProps'],
  containerRef?: Ref<ComponentRef<typeof DateTimeInputContainer>>,
  containerProps?: DateTimeInputContainerProps,
  fieldRef?: DateTimeInputFieldProps['fieldRef'],
  fieldProps?: Omit<DateTimeInputFieldProps, 'fieldRef'>,
}

const DateTimeInputComponent = ({
  allowRemove = false,
  start,
  end,
  weekStart,
  markToday,
  minuteIncrement,
  secondIncrement,
  millisecondIncrement,
  outsideClickCloses = true,
  actions,
  pickerProps,
  containerRef,
  containerProps,
  fieldRef,
  fieldProps,
  ...props
}: DateTimeInputProps) => {
  return (
    <DateTimeInputStateManager {...props}>
      <DateTimeInputContainer
        {...containerProps}
        ref={ReactUtils.assingRefsBuilder([containerRef])}
      >
        <DateTimeInputField {...fieldProps} fieldRef={fieldRef} />
        <DateTimeInputActions actions={actions} />
        <DateTimeInputPopup
          outsideClickCloses={outsideClickCloses}
          allowRemove={allowRemove}
          start={start}
          end={end}
          weekStart={weekStart}
          markToday={markToday}
          minuteIncrement={minuteIncrement}
          secondIncrement={secondIncrement}
          millisecondIncrement={millisecondIncrement}
          pickerProps={pickerProps}
        />
      </DateTimeInputContainer>
    </DateTimeInputStateManager>
  )
}

export const DateTimeInput = Object.assign(DateTimeInputComponent, {
  StateManager: DateTimeInputStateManager,
  Container: DateTimeInputContainer,
  Field: DateTimeInputField,
  Actions: DateTimeInputActions,
  ClearActionButton: DateTimeInputClearActionButton,
  DateModeActionButton: DateTimeInputDateModeActionButton,
  PickerPopUpActionButton: DateTimeInputPickerPopUpActionButton,
  Popup: DateTimeInputPopup,
  Context: DateTimeInputContext,
  Provider: DateTimeInputContext.Provider,
  Consumer: DateTimeInputContext.Consumer,
  useContext: useDateTimeInputContext
})
