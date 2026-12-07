import type React from 'react'
import { useControllableState } from './useControllableState'

export interface ControlledStateProps<T> {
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
  /** The default value to use if the component is uncontrolled */
  defaultValue?: T,
  /** Forces the component to be controlled even if value is undefined */
  isControlled?: boolean,
}

/** @deprecated Use useControllableState instead removed in v0.25.0*/
export const useControlledState = <T>({
  value,
  onValueChange,
  defaultValue,
  isControlled
}: ControlledStateProps<T>) : [T, React.Dispatch<React.SetStateAction<T>>, boolean] => {
  return useControllableState({
    value,
    onValueChange,
    initialValue: defaultValue,
    isControlled
  })
}