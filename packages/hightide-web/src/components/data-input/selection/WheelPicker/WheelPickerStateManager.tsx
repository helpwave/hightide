import { useCallback, useId, useLayoutEffect, useMemo, useRef } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { normalizeSelectionOptions, type SelectionOptionInput } from '../option'
import { WheelPickerContext } from './WheelPickerContext'
import type { WheelPickerController, WheelPickerLoopEvent } from './WheelPickerController'
import { wheelPickerStateTransition, type WheelPickerEvent, type WheelPickerState } from './WheelPickerState'
import { itemHeightOf, paintOptions, resolveStep } from './wheelPickerMotion'

export type WheelPickerStateManagerProps<T> = DOMInputStateManagerProps<WheelPickerState<T>, WheelPickerEvent<T>> & {
  options: ReadonlyArray<SelectionOptionInput<T>>,
  isLooping?: boolean,
  visibleRows?: number,
  onLoop?: (event: WheelPickerLoopEvent<T>) => void,
}

export function WheelPickerStateManager<T>({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  onLoop,
  options: optionsInput,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  isLooping = false,
  visibleRows = 1,
  children,
}: WheelPickerStateManagerProps<T>) {
  const generatedId = useId()
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onLoopStable = useStableEvent(onLoop)
  const onEventStable = useStableEvent(onEvent)

  const [value, setValue] = useControllableState<T | null>({
    value: controlledValue,
    initialValue: initialValue ?? null,
    onValueChange,
  })

  const state = useMemo<WheelPickerController<T>['state']>(() => {
    if (controlledState !== undefined) return controlledState
    return { value }
  }, [controlledState, value])
  const stateRef = useUpdatingValueRef(state)
  stateRef.current = state

  const constraints = useMemo<WheelPickerController<T>['constraints']>(() => ({
    interactionMode,
    isLooping,
  }), [interactionMode, isLooping])
  const constraintsRef = useUpdatingValueRef(constraints)
  constraintsRef.current = constraints

  const options = useMemo(() => normalizeSelectionOptions(optionsInput), [optionsInput])
  const optionElementsRef = useRef<Record<string, HTMLElement | null>>({})
  const itemsRef = useRef<HTMLDivElement | null>(null)
  const optionsRef = useRef(options)
  const selectedRef = useRef<T | null>(state.value)
  const userScrollingRef = useRef(false)
  const programmaticScrollDepthRef = useRef(0)
  optionsRef.current = options
  selectedRef.current = state.value

  const scrollToIndex = useCallback((index: number, behavior: ScrollBehavior) => {
    const scroller = itemsRef.current
    const currentOptions = optionsRef.current
    const elements = optionElementsRef.current
    const itemHeight = itemHeightOf(currentOptions, elements)
    if (!scroller || itemHeight <= 0) {
      return
    }
    const top = Math.max(0, Math.min(currentOptions.length - 1, index)) * itemHeight
    if (Math.abs(scroller.scrollTop - top) <= 1) {
      paintOptions(currentOptions, elements, scroller.scrollTop)
      return
    }
    if (behavior === 'auto') {
      programmaticScrollDepthRef.current += 1
      userScrollingRef.current = false
      scroller.scrollTo({ top, behavior })
      paintOptions(currentOptions, elements, top)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          programmaticScrollDepthRef.current = Math.max(0, programmaticScrollDepthRef.current - 1)
        })
      })
      return
    }
    userScrollingRef.current = true
    scroller.scrollTo({ top, behavior })
  }, [])

  const events = useMemo<WheelPickerController<T>['events']>(() => {
    const run = (event: WheelPickerEvent<T>) => {
      const current = stateRef.current
      const nextState = wheelPickerStateTransition(current, constraintsRef.current, event)
      selectedRef.current = nextState.value
      setValue(nextState.value)
      onEventStable(event)
      if (event.type === 'loop' && nextState !== current) {
        onLoopStable({
          value: event.value,
          direction: event.direction,
          loopedAround: event.loopedAround,
        })
      }
    }

    const publishSelection = (next: T) => {
      if (Object.is(selectedRef.current, next)) {
        return
      }
      run({ type: 'changeValue', value: next })
    }

    const stepBy = (steps: number) => {
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      const scroller = itemsRef.current
      const currentOptions = optionsRef.current
      const elements = optionElementsRef.current
      const itemHeight = itemHeightOf(currentOptions, elements)
      if (!scroller || itemHeight <= 0 || currentOptions.length === 0 || steps === 0) {
        return
      }
      const currentIndex = Math.round(scroller.scrollTop / itemHeight)
      const { index, loops } = resolveStep(currentIndex, steps, currentOptions.length, constraintsRef.current.isLooping)
      const option = currentOptions[index]
      if (!option) {
        return
      }
      scrollToIndex(index, 'auto')
      publishSelection(option.value)
      if (loops === 0) {
        return
      }
      const direction: 1 | -1 = loops > 0 ? 1 : -1
      const loopedAround: 'start' | 'end' = direction === 1 ? 'end' : 'start'
      for (let count = 0; count < Math.abs(loops); count += 1) {
        run({
          type: 'loop',
          value: option.value,
          direction,
          loopedAround,
        })
      }
    }

    const selectValue = (next: T) => {
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      const currentOptions = optionsRef.current
      const index = currentOptions.findIndex((option) => Object.is(option.value, next))
      if (index < 0) {
        return
      }
      const currentIndex = currentOptions.findIndex((option) => Object.is(option.value, selectedRef.current))
      if (constraintsRef.current.isLooping && currentIndex >= 0 && currentOptions.length > 1) {
        const forward = (index - currentIndex + currentOptions.length) % currentOptions.length
        const steps = forward <= currentOptions.length / 2 ? forward : forward - currentOptions.length
        if (steps !== 0 && (currentIndex + steps < 0 || currentIndex + steps >= currentOptions.length)) {
          stepBy(steps)
          return
        }
      }
      scrollToIndex(index, 'smooth')
      publishSelection(next)
    }

    const moveSelection = (direction: 'start' | 'end') => {
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      const currentOptions = optionsRef.current
      if (currentOptions.length === 0) {
        return
      }
      const nextIndex = direction === 'start' ? 0 : currentOptions.length - 1
      const option = currentOptions[nextIndex]
      if (!option) {
        return
      }
      scrollToIndex(nextIndex, 'smooth')
      publishSelection(option.value)
    }

    return {
      changeValue: (next: T | null) => {
        run({ type: 'changeValue', value: next })
      },
      stepBy,
      moveSelection,
      selectValue,
      interactionEnd: onInteractionEndStable,
      loop: onLoopStable,
    }
  }, [constraintsRef, onEventStable, onInteractionEndStable, onLoopStable, scrollToIndex, setValue, stateRef])

  const actionsRef = useRef(events)
  actionsRef.current = events

  const syncToSelected = useCallback((behavior: ScrollBehavior) => {
    if (userScrollingRef.current || constraintsRef.current.interactionMode !== 'editable') {
      return
    }
    const currentOptions = optionsRef.current
    if (currentOptions.length === 0) {
      return
    }
    const selectedValue = selectedRef.current
    const index = selectedValue === null
      ? 0
      : currentOptions.findIndex((option) => Object.is(option.value, selectedValue))
    scrollToIndex(index < 0 ? 0 : index, behavior)
  }, [constraintsRef, scrollToIndex])

  const optionsIdentity = options.map((option) => option.id).join('\u0000')

  useLayoutEffect(() => {
    syncToSelected('auto')
  }, [state.value, optionsIdentity, syncToSelected])

  useLayoutEffect(() => {
    const scroller = itemsRef.current
    if (!scroller) {
      return
    }
    let timer = 0
    let wheelRemainder = 0
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      const currentOptions = optionsRef.current
      const itemHeight = itemHeightOf(currentOptions, optionElementsRef.current)
      if (!itemHeight || currentOptions.length === 0) {
        return
      }
      const pixelDelta = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL
        ? event.deltaY
        : Math.sign(event.deltaY) * itemHeight
      const delta = Math.abs(pixelDelta) >= itemHeight
        ? Math.sign(pixelDelta) * itemHeight
        : pixelDelta
      wheelRemainder += delta
      const steps = Math.trunc(wheelRemainder / itemHeight)
      if (steps === 0) {
        return
      }
      wheelRemainder -= steps * itemHeight
      actionsRef.current.stepBy(steps)
    }
    const applyScrolledValue = () => {
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      const currentOptions = optionsRef.current
      const elements = optionElementsRef.current
      const itemHeight = itemHeightOf(currentOptions, elements)
      if (itemHeight <= 0 || currentOptions.length === 0) {
        return
      }
      const index = Math.round(scroller.scrollTop / itemHeight)
      const option = currentOptions[Math.max(0, Math.min(currentOptions.length - 1, index))]
      if (!option) {
        return
      }
      paintOptions(currentOptions, elements, scroller.scrollTop)
      actionsRef.current.changeValue(option.value)
    }
    const onScroll = () => {
      if (programmaticScrollDepthRef.current > 0) {
        paintOptions(optionsRef.current, optionElementsRef.current, scroller.scrollTop)
        return
      }
      if (constraintsRef.current.interactionMode !== 'editable') {
        return
      }
      userScrollingRef.current = true
      paintOptions(optionsRef.current, optionElementsRef.current, scroller.scrollTop)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        userScrollingRef.current = false
        applyScrolledValue()
      }, 80)
    }
    const onScrollEnd = () => {
      if (programmaticScrollDepthRef.current > 0) {
        return
      }
      window.clearTimeout(timer)
      userScrollingRef.current = false
      applyScrolledValue()
    }
    let touchStartY = 0
    let touchStartScroll = 0
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0
      touchStartScroll = scroller.scrollTop
    }
    const onTouchEnd = (event: TouchEvent) => {
      if (!constraintsRef.current.isLooping) {
        return
      }
      const currentOptions = optionsRef.current
      const itemHeight = itemHeightOf(currentOptions, optionElementsRef.current)
      if (itemHeight <= 0 || currentOptions.length === 0) {
        return
      }
      const endY = event.changedTouches[0]?.clientY ?? touchStartY
      const dragged = touchStartY - endY
      const maxScroll = (currentOptions.length - 1) * itemHeight
      const startedAtEnd = touchStartScroll >= maxScroll - 1
      const startedAtStart = touchStartScroll <= 1
      if (startedAtEnd && dragged > itemHeight / 2) {
        actionsRef.current.stepBy(1)
      } else if (startedAtStart && dragged < -itemHeight / 2) {
        actionsRef.current.stepBy(-1)
      }
    }
    const layout = scroller.parentElement ?? scroller
    layout.addEventListener('wheel', onWheel, { passive: false })
    layout.addEventListener('touchstart', onTouchStart, { passive: true })
    layout.addEventListener('touchend', onTouchEnd)
    scroller.addEventListener('scroll', onScroll, { passive: true })
    scroller.addEventListener('scrollend', onScrollEnd)
    return () => {
      window.clearTimeout(timer)
      layout.removeEventListener('wheel', onWheel)
      layout.removeEventListener('touchstart', onTouchStart)
      layout.removeEventListener('touchend', onTouchEnd)
      scroller.removeEventListener('scroll', onScroll)
      scroller.removeEventListener('scrollend', onScrollEnd)
    }
  }, [actionsRef, constraintsRef])

  const config = useMemo<WheelPickerController<T>['config']>(() => ({
    inputId: id ?? generatedId,
    isInvalid,
    isRequired,
    visibleRows,
    options,
    optionElementsRef,
    itemsRef,
    isPreview: false,
  }), [generatedId, id, isInvalid, isRequired, options, visibleRows])

  const contextValue = useMemo<WheelPickerController<T>>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <WheelPickerContext.Provider value={contextValue as WheelPickerController<unknown>}>
      {children}
    </WheelPickerContext.Provider>
  )
}
