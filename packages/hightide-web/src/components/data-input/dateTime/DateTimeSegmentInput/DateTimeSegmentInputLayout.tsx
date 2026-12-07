import clsx from 'clsx'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'

export type DateTimeSegmentInputLayoutProps = HTMLAttributes<HTMLDivElement>

export const DateTimeSegmentInputLayout = forwardRef<HTMLDivElement, DateTimeSegmentInputLayoutProps>(function DateTimeSegmentInputLayout(
  props,
  forwardedRef
) {
  const { state, config } = useDateTimeSegmentInputContext()

  return (
    <div
      {...props}
      ref={forwardedRef}
      id={config.inputId}
      role="group"
      data-value={PropsUtil.dataAttributes.bool(state.value != null)}
      className={clsx('date-time-segment-input', props.className)}
    />
  )
})
