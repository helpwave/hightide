import { useControllableState } from '@helpwave/hightide-utils/hooks'
import type { PropsWithChildren } from 'react'
import { DrawerContext } from './DrawerContext'

export interface DrawerRootProps extends PropsWithChildren {
  isOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  initialIsOpen?: boolean,
}

export function DrawerRoot({
  children,
  isOpen: controlledIsOpen,
  onIsOpenChange,
  initialIsOpen = false,
}: DrawerRootProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: controlledIsOpen,
    onValueChange: onIsOpenChange,
    initialValue: initialIsOpen,
  })

  return (
    <DrawerContext.Provider value={{ isOpen, setOpen: setIsOpen }}>
      {children}
    </DrawerContext.Provider>
  )
}


