import type { ReactNode, RefObject } from 'react'
import { MenuContent, type MenuContentProps } from './MenuContent'
import { MenuContext } from './MenuContext'
import { MenuItem } from './MenuItem'
import { MenuNavigationItem } from './MenuNavigationItem'
import { type MenuEvent } from './MenuState'
import { MenuStateManager } from './MenuStateManager'
import { MenuTrigger, type MenuTriggerProps } from './MenuTrigger'

export type MenuProps = {
  children?: ReactNode,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  onEvent?: (event: MenuEvent) => void,
  disabled?: boolean,
  trigger: MenuTriggerProps['children'],
  triggerProps?: Partial<MenuTriggerProps>,
  contentRef?: RefObject<HTMLDivElement | null>,
  contentProps?: MenuContentProps,
}

const MenuComponent = ({
  children,
  isOpen,
  initialIsOpen = false,
  onIsOpenChange,
  onEvent,
  disabled = false,
  trigger,
  triggerProps,
  contentProps,
  contentRef,
}: MenuProps) => {
  return (
    <MenuStateManager
      isOpen={isOpen}
      initialIsOpen={initialIsOpen}
      onIsOpenChange={onIsOpenChange}
      onEvent={onEvent}
      disabled={disabled}
    >
      <MenuTrigger {...triggerProps}>
        {trigger}
      </MenuTrigger>
      <MenuContent ref={contentRef} {...contentProps}>
        {children}
      </MenuContent>
    </MenuStateManager>
  )
}

export const Menu = Object.assign(MenuComponent, {
  StateManager: MenuStateManager,
  Trigger: MenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  NavigationItem: MenuNavigationItem,
  Context: MenuContext,
  Provider: MenuContext.Provider,
  Consumer: MenuContext.Consumer,
})
