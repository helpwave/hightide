import type { SetStateAction } from 'react'
import { isFunction } from './typing'

export const resolveFn = <T>(action: SetStateAction<T>, prev: T): T => {
  return isFunction(action) ? action(prev) : action
}

export const SetStateUtils = {
  resolve: resolveFn,
}

/** @deprecated Use SetStateUtils.resolveSetState instead. */
export const resolve = resolveFn