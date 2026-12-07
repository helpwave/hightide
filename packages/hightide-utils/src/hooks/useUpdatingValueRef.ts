import type { RefObject } from 'react'
import { useEffect, useRef } from 'react'

export function useUpdatingValueRef<T>(value: T): RefObject<T> {
  const valueRef = useRef<T>(value)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  return valueRef
}
