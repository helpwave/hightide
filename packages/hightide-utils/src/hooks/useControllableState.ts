import type React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useStableEvent } from './useStableEvent'
import { useLogOnce } from './useLogOnce'
import { isFunction } from '../utils'

export interface ControllableStateProps<T> {
  /**
   * The controlled value of the state.
   *
   * This is determines whether the state:
   * 1. (value !== undefined) => controlled
   * 2. (value === undefined) => uncontrolled
   *
   * If you need to include undefined as a valid state, you can set isControlled to true to force the component to be controlled.
   */
  value?: T,
  /** The callback whenever a setter changes the value */
  onValueChange?: (value: T) => void,
  /** The initial value to use if the component is uncontrolled */
  initialValue?: T,
  /** Forces the component to be controlled even if value is undefined */
  isControlled?: boolean,
}

export const useControllableState = <T>({
  value: controlledValue,
  onValueChange,
  initialValue: defaultValue,
  isControlled: isEnforcingControlled
}: ControllableStateProps<T>) : [T, React.Dispatch<React.SetStateAction<T>>, boolean] => {
  const [internalValue, setInternalValue] = useState<T>(() => defaultValue as T)
  const prevInternalValueRef = useRef<T>(defaultValue as T)

  const [isControlled] = useState(isEnforcingControlled || controlledValue !== undefined)

  const onValueChangeStable = useStableEvent(onValueChange)

  useLogOnce(
    'useControllableState: Attempted to change from controlled to uncontrolled or vice versa.'
    + 'For a controlled state: isControlled === true OR value !== undefined'
    + 'For an uncontrolled state: isControlled === false OR value === undefined',
    isControlled !== (isEnforcingControlled || controlledValue !== undefined),
    { type: 'error' }
  )

  useEffect(() => {
    if (prevInternalValueRef.current !== internalValue) {
      onValueChangeStable(internalValue)
      prevInternalValueRef.current = internalValue
    }
  }, [internalValue, onValueChangeStable])

  const value = (isControlled ? controlledValue : internalValue) as T
  const setState: React.Dispatch<React.SetStateAction<T>> = useCallback((updater) => {
    if (isControlled) {
      const nextValue = isFunction(updater) ? updater(controlledValue as T) : updater
      if (controlledValue !== nextValue) {
        onValueChangeStable(nextValue)
      }
    } else {
      setInternalValue(updater)
    }
  }, [isControlled, controlledValue, onValueChangeStable])

  return [value, setState, isControlled]
}
