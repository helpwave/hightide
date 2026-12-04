import { useCallback, useId, useMemo, useRef } from 'react'
import type { ChangeRateCurveProps, StepperLoopEvent } from '@helpwave/hightide-utils/hooks'
import { useControllableState, useStableEvent, useStepperHold, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DirectionNumber } from '@helpwave/hightide-utils/utils'
import type { DOMInputStateManagerProps } from '../../domInput'
import { NumberStepperInputContext } from './NumberStepperInputContext'
import type { NumberStepperInputController, NumberStepperInputScrollInputMethod } from './NumberStepperInputController'
import {
  numberStepperInputStateTransition,
  type NumberStepperInputEvent,
  type NumberStepperInputState
} from './NumberStepperInputState'

export type NumberStepperInputStateManagerProps = DOMInputStateManagerProps<NumberStepperInputState, NumberStepperInputEvent> & {
  minimum?: number,
  maximum?: number,
  stepSize?: number,
  isLooping?: boolean,
  changeRateCurveProps?: ChangeRateCurveProps,
  onLooped?: (event: StepperLoopEvent) => void,
}

type ActiveInputState = {
  type: NumberStepperInputScrollInputMethod | null,
  direction: DirectionNumber,
}

export function NumberStepperInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  minimum,
  maximum,
  stepSize = 1,
  isLooping = false,
  changeRateCurveProps,
  onLooped,
  children,
}: NumberStepperInputStateManagerProps) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onLoopedStable = useStableEvent(onLooped)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState({
    value: controlledValue,
    initialValue: initialValue ?? 0,
    onValueChange,
  })

  const state = useMemo<NumberStepperInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return {
      value,
    }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<NumberStepperInputController['constraints']>(() => ({
    interactionMode,
    minimum,
    maximum,
    stepSize,
    isLooping,
  }), [interactionMode, isLooping, maximum, minimum, stepSize])
  const constraintsRef = useUpdatingValueRef(constraints)

  const config = useMemo<NumberStepperInputController['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
  }), [generatedId, id, isInvalid, isRequired])

  const runTransition = useCallback((event: NumberStepperInputEvent) => {
    const nextState = numberStepperInputStateTransition(stateRef.current, constraintsRef.current, event)
    setValue(nextState.value)
    onEventStable(event)
  }, [constraintsRef, onEventStable, setValue, stateRef])

  const activeInputStateRef = useRef<ActiveInputState>({ type: null, direction: 1 })
  const { startHold, stopHold } = useStepperHold({
    disabled: interactionMode !== 'editable',
    minimum,
    maximum,
    isLooping,
    value: state.value,
    stepSize,
    changeRateCurveProps,
    onValueChange: (next: number) => {
      runTransition({ type: 'changeValue', value: next })
    },
    onLooped: onLoopedStable,
  })
  const startScroll = useCallback((inputType: NumberStepperInputScrollInputMethod, direction: DirectionNumber) => {
    const activeInputState = activeInputStateRef.current
    if (activeInputState.type !== null) return
    activeInputState.type = inputType
    activeInputState.direction = direction
    startHold(direction)
  }, [startHold])
  const stopScroll = useCallback((inputType: NumberStepperInputScrollInputMethod, direction: DirectionNumber) => {
    const activeInputState = activeInputStateRef.current
    if (inputType !== activeInputState.type || direction !== activeInputState.direction) return
    activeInputState.type = null
    stopHold()
  }, [stopHold])

  const events = useMemo<NumberStepperInputController['events']>(() => ({
    changeValue: (next: number) => {
      runTransition({ type: 'changeValue', value: next })
    },
    startScroll,
    stopScroll,
    interactionEnd: onInteractionEndStable,
    looped: onLoopedStable,
  }), [runTransition, startScroll, stopScroll, onInteractionEndStable, onLoopedStable])

  const contextValue = useMemo<NumberStepperInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <NumberStepperInputContext.Provider value={contextValue}>
      {children}
    </NumberStepperInputContext.Provider>
  )
}
