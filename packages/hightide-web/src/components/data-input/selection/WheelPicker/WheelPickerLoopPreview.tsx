import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { forwardRef, useMemo } from 'react'
import clsx from 'clsx'

import type { WheelPickerController } from './WheelPickerController'
import { useWheelPickerContext, WheelPickerContext } from './WheelPickerContext'

export type WheelPickerLoopPreviewProps = HTMLAttributes<HTMLDivElement> & {
  placement?: 'start' | 'end',
  children?: ReactNode,
}

export const WheelPickerLoopPreview = forwardRef(function WheelPickerLoopPreview({
  placement = 'start',
  className,
  children,
  ...props
}: WheelPickerLoopPreviewProps, forwardedRef: Ref<HTMLDivElement>) {
  const context = useWheelPickerContext<unknown>()
  const previewContext = useMemo<WheelPickerController<unknown>>(() => ({
    ...context,
    config: {
      ...context.config,
      isPreview: true,
    },
  }), [context])

  return (
    <WheelPickerContext.Provider value={previewContext}>
      <div
        {...props}
        ref={forwardedRef}
        aria-hidden
        className={clsx(
          'wheel-picker-loop-preview',
          placement === 'end' && 'wheel-picker-loop-preview-end',
          className
        )}
      >
        {children}
      </div>
    </WheelPickerContext.Provider>
  )
})
