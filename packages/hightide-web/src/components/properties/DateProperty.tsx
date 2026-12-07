import clsx from 'clsx'
import { CalendarDays } from 'lucide-react'
import { Icon } from '../visualization/Icon'
import { PropertyBase, type PropertyField } from './PropertyBase'
import { DateTimeInput, type DateTimeInputProps } from '../data-input/dateTime/DateTimeInput'
import { PropsUtil } from '../../utils/propsUtil'

export type DatePropertyProps =
  PropertyField<Date | null>
  & Omit<DateTimeInputProps, 'mode' | 'allowRemove' | keyof PropertyField<Date | null>>
  & {
    type?: 'dateTime' | 'date',
    allowRemove?: boolean,
    className?: string,
  }

export const DateProperty = ({
  name,
  value,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onRemove,
  onValueClear,
  onEditComplete: _onEditComplete,
  isRequired,
  id,
  interactionMode,
  isInvalid,
  allowClear = true,
  allowRemove = true,
  type = 'dateTime',
  className,
  containerProps,
  ...inputProps
}: DatePropertyProps) => {
  const isDisabled = interactionMode === 'disabled'
  const isReadOnly = interactionMode === 'readonly'
  const hasValue = !!value

  return (
    <PropertyBase
      name={name}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      allowClear={allowClear}
      allowRemove={allowRemove}
      onRemove={onRemove}
      onValueClear={onValueClear ?? (() => {
        onValueChange?.(null)
        onInteractionEnd?.()
      })}
      hasValue={hasValue}
      icon={<Icon icon={CalendarDays} />}
      className={className}
    >
      {({ invalid }) => (
        <DateTimeInput
          actions={[<DateTimeInput.PickerPopUpActionButton key="picker" />]}
          {...inputProps}
          value={value}
          initialValue={initialValue}
          mode={type}
          isInvalid={invalid}
          interactionMode={interactionMode}
          isRequired={isRequired}
          id={id}
          onValueChange={onValueChange}
          onInteractionEnd={onInteractionEnd}
          containerProps={{
            ...containerProps,
            className: clsx('property-input flex-row-4 pr-0', containerProps?.className),
            ...{ 'data-invalid': PropsUtil.dataAttributes.bool(invalid) },
          }}
        />
      )}
    </PropertyBase>
  )
}
