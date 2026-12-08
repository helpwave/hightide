import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'

export type ExpandableContentProps = HTMLAttributes<HTMLDivElement>

export const ExpandableContent = forwardRef<HTMLDivElement, ExpandableContentProps>(function ExpandableContent({
  ...props
}, ref) {
  return (
    <div
      {...props}
      ref={ref}
      className={clsx('expandable-content', props.className)}
    />
  )
})
