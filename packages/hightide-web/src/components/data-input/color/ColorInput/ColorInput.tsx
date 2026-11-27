import type { ComponentRef, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { ColorInputContext } from './ColorInputContext'
import { ColorInputControl, type ColorInputControlProps } from './ColorInputControl'
import { ColorInputDialog } from './ColorInputDialog'
import { ColorInputField, type ColorInputFieldProps } from './ColorInputField'
import { ColorInputLayout, type ColorInputLayoutProps } from './ColorInputLayout'
import { ColorInputStateManager, type ColorInputStateManagerProps } from './ColorInputStateManager'
import { ColorInputSwatch } from './ColorInputSwatch'

export type ColorInputProps = Omit<ColorInputStateManagerProps, 'children'> & {
  hasAlpha?: boolean,
  isCapitalized?: boolean,
  layoutRef?: Ref<ComponentRef<typeof ColorInputLayout>>,
  layoutProps?: ColorInputLayoutProps,
  controlRef?: Ref<ComponentRef<typeof ColorInputControl>>,
  controlProps?: ColorInputControlProps,
  inputRef?: Ref<ComponentRef<typeof ColorInputField>>,
  inputProps?: ColorInputFieldProps,
}

const ColorInputComponent = ({
  value,
  initialValue,
  onValueChange,
  onStateEvent,
  isInvalid,
  isDisabled,
  isReadOnly,
  isRequired,
  id,
  hasAlpha = false,
  isCapitalized = false,
  layoutRef,
  layoutProps,
  controlRef,
  controlProps,
  inputRef,
  inputProps,
}: ColorInputProps) => {
  return (
    <ColorInputStateManager
      value={value}
      initialValue={initialValue}
      onValueChange={onValueChange}
      hasAlpha={hasAlpha}
      isCapitalized={isCapitalized}
      onStateEvent={onStateEvent}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      isRequired={isRequired}
      id={id}
    >
      <ColorInputLayout
        {...layoutProps}
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
      >
        <ColorInputControl
          {...controlProps}
          ref={controlRef}
        >
          <ColorInputField
            {...inputProps}
            ref={ReactUtils.assingRefsBuilder([inputRef])}
          />
          <ColorInputSwatch />
        </ColorInputControl>
        <ColorInputDialog />
      </ColorInputLayout>
    </ColorInputStateManager>
  )
}

export const ColorInput = Object.assign(ColorInputComponent, {
  StateManager: ColorInputStateManager,
  Layout: ColorInputLayout,
  Control: ColorInputControl,
  Field: ColorInputField,
  Swatch: ColorInputSwatch,
  Dialog: ColorInputDialog,
  Context: ColorInputContext,
  Provider: ColorInputContext.Provider,
  Consumer: ColorInputContext.Consumer,
})
