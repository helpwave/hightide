import type { TransitionFunction } from '@helpwave/hightide-utils/interfaces'

export type MenuState = {
  isOpen: boolean,
}

export type MenuConstraints = {
  disabled: boolean,
}

export type MenuEvent = {
  type: 'open' | 'close' | 'toggle',
}

export const menuStateTransition: TransitionFunction<MenuState, MenuConstraints, MenuEvent> = (
  state,
  constraints,
  event
) => {
  if (constraints.disabled && event.type !== 'close') {
    return state
  }
  switch (event.type) {
  case 'open':
    return { isOpen: true }
  case 'close':
    return { isOpen: false }
  case 'toggle':
    return { isOpen: !state.isOpen }
  }
}
