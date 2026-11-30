import { useEffect, useId, useMemo, useRef } from 'react'
import type { DOMInputStateManagerProps } from '../../domInput'
import { useInputStateManager } from '@helpwave/hightide-utils/hooks'
import { ColorInputContext, type ColorInputContextValue } from './ColorInputContext'
import { defaultHex } from './hexColor'
import { colorInputStateFromHex, colorInputStateTransition, type ColorInputEvent, type ColorInputState } from './ColorInputState'

export type ColorInputStateManagerProps = DOMInputStateManagerProps<ColorInputState, ColorInputEvent> & {
  hasAlpha?: boolean,
  isCapitalized?: boolean,
}

export function ColorInputStateManager({
  state,
  value,
  initialValue,
  onValueChange,
  onStateChange,
  onStateEvent,
  isInvalid = false,
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  id,
  hasAlpha,
  isCapitalized = false,
  children,
}: ColorInputStateManagerProps) {
  const generatedId = useId()
  const popupId = useMemo(() => `color-input-popup-${generatedId}`, [generatedId])
  const anchorRef = useRef<HTMLDivElement>(null)
  const machine = useInputStateManager({
    state,
    value,
    onValueChange,
    initialState: () => {
      const resolvedHasAlpha = hasAlpha ?? false
      const resolvedValue = value ?? initialValue ?? defaultHex(resolvedHasAlpha)
      return colorInputStateFromHex(resolvedValue, resolvedHasAlpha)
    },
    transition: colorInputStateTransition,
    onStateChange,
    onStateEvent,
  })


  const { dispatch, state: colorState, store } = machine

  useEffect(() => {
    if (store.getSnapshot().hasAlpha === hasAlpha || hasAlpha === undefined) return
    dispatch({ type: 'setHasAlpha', hasAlpha })
  }, [dispatch, hasAlpha, store])


  useEffect(() => {
    if ((isReadOnly || isDisabled) && store.getSnapshot().isOpen) {
      dispatch({ type: 'close' })
    }
  }, [isDisabled, isReadOnly, dispatch, store])

  const config = useMemo(() => ({
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    id,
    isCapitalized,
  }), [isCapitalized, isDisabled, isInvalid, isReadOnly, isRequired, id])

  const contextValue = useMemo<ColorInputContextValue>(() => ({
    state: colorState,
    dispatch,
    config,
    popupId,
    anchorRef,
  }), [anchorRef, colorState, config, dispatch, popupId])

  return (
    <ColorInputContext.Provider value={contextValue}>
      {children}
    </ColorInputContext.Provider>
  )
}
