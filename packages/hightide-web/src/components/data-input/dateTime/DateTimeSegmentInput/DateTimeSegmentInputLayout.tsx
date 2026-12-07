import clsx from 'clsx'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'

export type DateTimeSegmentInputLayoutProps = HTMLAttributes<HTMLDivElement>

export const DateTimeSegmentInputLayout = forwardRef<HTMLDivElement, DateTimeSegmentInputLayoutProps>(function DateTimeSegmentInputLayout(
  props,
  forwardedRef
) {
  const { config } = useDateTimeSegmentInputContext()

  return (
    <div
      {...props}
      ref={forwardedRef}
      id={config.inputId}
      role="group"
      className={clsx('date-time-segment-input', props.className)}
    />
  )
})
