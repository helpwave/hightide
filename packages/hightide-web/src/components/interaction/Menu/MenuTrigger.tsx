import type { ReactNode, RefObject } from 'react'
import { useMemo } from 'react'
import { useMenuContext } from './MenuContext'

export type MenuTriggerBag = {
  ref: RefObject<HTMLElement | null>,
  onClick: () => void,
  isOpen: boolean,
  disabled: boolean,
}

export type MenuTriggerProps = {
  children: (bag: MenuTriggerBag) => ReactNode,
}

export function MenuTrigger({
  children,
}: MenuTriggerProps) {
  const { state, dispatch, disabled, triggerRef } = useMenuContext()

  const bag = useMemo<MenuTriggerBag>(() => ({
    ref: triggerRef,
    onClick: () => dispatch({ type: 'toggle' }),
    isOpen: state.isOpen,
    disabled,
  }), [disabled, dispatch, triggerRef, state.isOpen])

  return children(bag)
}
