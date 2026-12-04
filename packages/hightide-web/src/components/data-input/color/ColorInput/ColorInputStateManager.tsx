import { useEffect, useId, useMemo, useRef } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { ColorInputContext } from './ColorInputContext'
import type { ColorInputController } from './ColorInputController'
import { defaultHex, type HexColor } from './hexColor'
import {
  colorInputStateForConstraints,
  colorInputStateFromHex,
  colorInputStateTransition,
  type ColorInputEvent,
  type ColorInputState
} from './ColorInputState'

export type ColorInputStateManagerProps = DOMInputStateManagerProps<ColorInputState, ColorInputEvent> & {
  hasAlpha?: boolean,
  isCapitalized?: boolean,
  text?: string,
  initialText?: string,
  onTextChange?: (text: string) => void,
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  hue?: number,
  initialHue?: number,
  onHueChange?: (hue: number) => void,
  saturation?: number,
  initialSaturation?: number,
  onSaturationChange?: (saturation: number) => void,
  valueLevel?: number,
  initialValueLevel?: number,
  onValueLevelChange?: (valueLevel: number) => void,
  alphaLevel?: number,
  initialAlphaLevel?: number,
  onAlphaLevelChange?: (alphaLevel: number) => void,
  onFocus?: () => void,
}

export function ColorInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  text: controlledText,
  initialText,
  onTextChange,
  isOpen: controlledIsOpen,
  initialIsOpen,
  onIsOpenChange,
  hue: controlledHue,
  initialHue,
  onHueChange,
  saturation: controlledSaturation,
  initialSaturation,
  onSaturationChange,
  valueLevel: controlledValueLevel,
  initialValueLevel,
  onValueLevelChange,
  alphaLevel: controlledAlphaLevel,
  initialAlphaLevel,
  onAlphaLevelChange,
  onFocus,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  hasAlpha = false,
  isCapitalized = false,
  children,
}: ColorInputStateManagerProps) {
  const generatedId = useId()
  const popupId = useMemo(() => `color-input-popup-${generatedId}`, [generatedId])
  const anchorRef = useRef<HTMLDivElement>(null)
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onFocusStable = useStableEvent(onFocus)
  const onEventStable = useStableEvent(onEvent)
  const seed = colorInputStateFromHex(controlledValue ?? initialValue ?? defaultHex(hasAlpha), hasAlpha)

  const [value, setValue] = useControllableState<HexColor>({
    value: controlledValue,
    initialValue: initialValue ?? seed.value,
    onValueChange,
  })
  const [text, setText] = useControllableState({
    value: controlledText,
    initialValue: initialText ?? seed.text,
    onValueChange: onTextChange,
  })
  const [isOpen, setIsOpen] = useControllableState({
    value: controlledIsOpen,
    initialValue: initialIsOpen ?? seed.isOpen,
    onValueChange: onIsOpenChange,
  })
  const [hue, setHue] = useControllableState({
    value: controlledHue,
    initialValue: initialHue ?? seed.hue,
    onValueChange: onHueChange,
  })
  const [saturation, setSaturation] = useControllableState({
    value: controlledSaturation,
    initialValue: initialSaturation ?? seed.saturation,
    onValueChange: onSaturationChange,
  })
  const [valueLevel, setValueLevel] = useControllableState({
    value: controlledValueLevel,
    initialValue: initialValueLevel ?? seed.valueLevel,
    onValueChange: onValueLevelChange,
  })
  const [alphaLevel, setAlphaLevel] = useControllableState({
    value: controlledAlphaLevel,
    initialValue: initialAlphaLevel ?? seed.alphaLevel,
    onValueChange: onAlphaLevelChange,
  })

  const state = useMemo<ColorInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    const next = colorInputStateForConstraints({
      value,
      text,
      isOpen,
      hue,
      saturation,
      valueLevel,
      alphaLevel,
    }, hasAlpha)
    if (interactionMode === 'disabled' && next.isOpen) return { ...next, isOpen: false }
    return next
  }, [alphaLevel, controlledState, hasAlpha, hue, interactionMode, isOpen, saturation, text, value, valueLevel])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<ColorInputController['constraints']>(() => ({
    interactionMode,
    hasAlpha,
  }), [hasAlpha, interactionMode])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<ColorInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    isCapitalized,
    popupId,
    anchorRef,
  }), [anchorRef, generatedId, id, isCapitalized, isInvalid, isRequired, popupId])

  const events = useMemo<ColorInputController['events']>(() => {
    const run = (event: ColorInputEvent) => {
      const nextState = colorInputStateTransition(stateRef.current, constraintsRef.current, event)
      setValue(nextState.value)
      setText(nextState.text)
      setIsOpen(nextState.isOpen)
      setHue(nextState.hue)
      setSaturation(nextState.saturation)
      setValueLevel(nextState.valueLevel)
      setAlphaLevel(nextState.alphaLevel)
      onEventStable(event)
    }
    return {
      changeValue: (next: HexColor) => {
        run({ type: 'changeValue', value: next })
      },
      changeText: (next: string) => {
        run({ type: 'textChange', text: next })
      },
      pickSaturation: (nextSaturation: number, nextValueLevel: number) => {
        run({ type: 'pickSaturation', saturation: nextSaturation, valueLevel: nextValueLevel })
      },
      pickHue: (nextHue: number) => {
        run({ type: 'pickHue', hue: nextHue })
      },
      pickAlpha: (nextAlphaLevel: number) => {
        run({ type: 'pickAlpha', alphaLevel: nextAlphaLevel })
      },
      sync: (next: HexColor) => {
        run({ type: 'sync', value: next })
      },
      resetAlpha: () => {
        run({ type: 'resetAlpha' })
      },
      open: () => {
        run({ type: 'open' })
      },
      close: () => {
        run({ type: 'close' })
      },
      blur: () => {
        run({ type: 'blur' })
      },
      interactionEnd: onInteractionEndStable,
      focus: onFocusStable,
    }
  }, [
    constraintsRef,
    onEventStable,
    setAlphaLevel,
    setHue,
    setIsOpen,
    setSaturation,
    setText,
    setValue,
    setValueLevel,
    stateRef,
    onFocusStable,
    onInteractionEndStable,
  ])

  useEffect(() => {
    if (interactionMode !== 'disabled') return
    if (!isOpen && !state.isOpen) return
    events.close()
  }, [events, interactionMode, isOpen, state.isOpen])

  const contextValue = useMemo<ColorInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <ColorInputContext.Provider value={contextValue}>
      {children}
    </ColorInputContext.Provider>
  )
}
