import type { ReactNode } from 'react'
import { useCallback, useMemo, useRef } from 'react'
import { useControllableState, useStableEvent } from '@helpwave/hightide-utils/hooks'
import { MenuContext, type MenuContextValue } from './MenuContext'
import { menuStateTransition, type MenuConstraints, type MenuEvent, type MenuState } from './MenuState'

export type MenuStateManagerProps = {
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  onEvent?: (event: MenuEvent) => void,
  disabled?: boolean,
  children?: ReactNode,
}

export function MenuStateManager({
  isOpen,
  initialIsOpen = false,
  onIsOpenChange,
  onEvent,
  disabled = false,
  children,
}: MenuStateManagerProps) {
  const [open, setOpen] = useControllableState({
    value: isOpen,
    initialValue: initialIsOpen,
    onValueChange: onIsOpenChange,
  })
  const onEventStable = useStableEvent(onEvent)

  const dispatch = useCallback((event: MenuEvent) => {
    onEventStable(event)
    const constraints: MenuConstraints = { disabled }
    setOpen((current) => menuStateTransition({ isOpen: current }, constraints, event).isOpen)
  }, [disabled, onEventStable, setOpen])

  const triggerRef = useRef<HTMLElement | null>(null)

  const state = useMemo<MenuState>(() => ({ isOpen: open && !disabled }), [disabled, open])

  const contextValue = useMemo<MenuContextValue>(() => ({
    state,
    dispatch,
    disabled,
    triggerRef,
  }), [disabled, dispatch, state, triggerRef])

  return (
    <MenuContext.Provider value={contextValue}>
      {children}
    </MenuContext.Provider>
  )
}
