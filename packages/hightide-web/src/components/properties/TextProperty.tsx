import { Text } from 'lucide-react'
import { Icon } from '../visualization/Icon'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { useEditCompletable } from '@helpwave/hightide-utils/hooks'
import { Textarea } from '../data-input/text/Textarea'
import type { PropertyField } from './PropertyBase'
import { PropertyBase } from './PropertyBase'

export type TextPropertyProps = PropertyField<string>

/**
 * An Input for Text properties
 */
export const TextProperty = ({
  value,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onEditComplete,
  interactionMode,
  isInvalid,
  isRequired,
  id,
  ...baseProps
}: TextPropertyProps) => {
  const translation = useHightideTranslation()
  const isDisabled = interactionMode === 'disabled'
  const isReadOnly = interactionMode === 'readonly'
  const hasValue = value !== undefined
  const edit = useEditCompletable({
    value: value ?? initialValue ?? '',
    onEditComplete,
    delay: 3000,
  })

  return (
    <PropertyBase
      {...baseProps}
      isReadOnly={isReadOnly}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      isRequired={isRequired}
      hasValue={hasValue}
      icon={<Icon icon={Text} />}
    >
      {({ invalid }) => (
        <Textarea
          value={value}
          initialValue={initialValue}
          interactionMode={interactionMode}
          isInvalid={invalid}
          isRequired={isRequired}
          id={id}
          onValueChange={onValueChange}
          onInteractionEnd={onInteractionEnd}
          inputProps={{
            className: 'property-input w-full',
            rows: 5,
            placeholder: translation('text'),
            onChange: () => edit.setTimer(),
            onBlur: () => edit.completeNow(),
          }}
        />
      )}
    </PropertyBase>
  )
}
