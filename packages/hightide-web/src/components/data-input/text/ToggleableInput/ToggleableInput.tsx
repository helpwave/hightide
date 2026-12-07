import type { ComponentRef, Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import type { TextInputElementProps } from '../TextInput'
import { ToggleableInputContext } from './ToggleableInputContext'
import { ToggleableInputDisplay } from './ToggleableInputDisplay'
import { ToggleableInputField, type ToggleableInputEditOptions, type ToggleableInputFieldProps } from './ToggleableInputField'
import { ToggleableInputLayout, type ToggleableInputLayoutProps } from './ToggleableInputLayout'
import { ToggleableInputStateManager, type ToggleableInputStateManagerProps } from './ToggleableInputStateManager'

export type ToggleableInputProps = Omit<ToggleableInputStateManagerProps, 'children'> & {
  editCompleteOptions?: ToggleableInputEditOptions,
  layoutRef?: Ref<ComponentRef<typeof ToggleableInputLayout>>,
  layoutProps?: ToggleableInputLayoutProps,
  inputRef?: ToggleableInputFieldProps['inputRef'],
  inputProps?: TextInputElementProps,
}

const ToggleableInputComponent = ({
  editCompleteOptions,
  layoutRef,
  layoutProps,
  inputRef,
  inputProps,
  ...props
}: ToggleableInputProps) => {
  return (
    <ToggleableInputStateManager {...props}>
      <ToggleableInputLayout
        {...layoutProps}
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
      >
        <ToggleableInputField
          inputRef={inputRef}
          inputProps={inputProps}
          editOptions={editCompleteOptions}
        />
        <ToggleableInputDisplay />
      </ToggleableInputLayout>
    </ToggleableInputStateManager>
  )
}

export const ToggleableInput = Object.assign(ToggleableInputComponent, {
  StateManager: ToggleableInputStateManager,
  Layout: ToggleableInputLayout,
  Field: ToggleableInputField,
  Display: ToggleableInputDisplay,
  Context: ToggleableInputContext,
  Provider: ToggleableInputContext.Provider,
  Consumer: ToggleableInputContext.Consumer,
})
