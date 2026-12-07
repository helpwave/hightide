import clsx from 'clsx'
import type { HTMLAttributes, ReactNode } from 'react'
import { forwardRef } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useColorInputContext } from './ColorInputContext'

export type ColorInputControlProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode,
}

export const ColorInputControl = forwardRef<HTMLDivElement, ColorInputControlProps>(function ColorInputControl(
  props,
  forwardedRef
) {
  const { state, config, constraints } = useColorInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([config.anchorRef, forwardedRef])}
      data-value={PropsUtil.dataAttributes.bool(!!state.value)}
      data-alpha={PropsUtil.dataAttributes.bool(constraints.hasAlpha)}
      {...PropsUtil.dataAttributes.interactionStates({
        disabled: isDisabled,
        readOnly: isReadOnly,
        invalid: config.isInvalid,
        required: config.isRequired,
      })}
      {...PropsUtil.aria.interactionStates({
        disabled: isDisabled,
        readOnly: isReadOnly,
        invalid: config.isInvalid,
        required: config.isRequired,
      }, props)}
      className={clsx('color-input input-element', props.className)}
    />
  )
})
