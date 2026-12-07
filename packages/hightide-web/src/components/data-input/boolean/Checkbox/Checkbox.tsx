import { type ComponentRef, type Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { CheckboxContext, useCheckboxContext } from './CheckboxContext'
import { CheckboxIcon, type CheckboxIconProps } from './CheckboxIcon'
import { CheckboxStateManager, type CheckboxStateManagerProps } from './CheckboxStateManager'
import { CheckboxTrigger, type CheckboxTriggerProps } from './CheckboxTrigger'

export type CheckboxProps = Omit<CheckboxStateManagerProps, 'children'>
  & {
    alwaysShowCheckIcon?: boolean,
    isRounded?: boolean,
    triggerRef?: Ref<ComponentRef<typeof CheckboxTrigger>>,
    triggerProps?: CheckboxTriggerProps,
    iconRef?: Ref<ComponentRef<typeof CheckboxIcon>>,
    iconProps?: CheckboxIconProps,
  }

const CheckboxComponent = ({
  alwaysShowCheckIcon = false,
  isRounded = false,
  triggerRef,
  triggerProps,
  iconRef,
  iconProps,
  ...props
}: CheckboxProps) => {
  return (
    <CheckboxStateManager {...props}>
      <CheckboxTrigger
        ref={ReactUtils.assingRefsBuilder([triggerRef])}
        isRounded={isRounded}
        {...triggerProps}
      >
        <CheckboxIcon
          ref={ReactUtils.assingRefsBuilder([iconRef])}
          alwaysShowCheckIcon={alwaysShowCheckIcon}
          {...iconProps}
        />
      </CheckboxTrigger>
    </CheckboxStateManager>
  )
}

export const Checkbox = Object.assign(CheckboxComponent, {
  StateManager: CheckboxStateManager,
  Trigger: CheckboxTrigger,
  Icon: CheckboxIcon,
  Context: CheckboxContext,
  Provider: CheckboxContext.Provider,
  Consumer: CheckboxContext.Consumer,
  useContext: useCheckboxContext
})
