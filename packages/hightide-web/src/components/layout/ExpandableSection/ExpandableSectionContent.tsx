import { forwardRef } from 'react'
import clsx from 'clsx'
import { ExpandableContent } from '../Expandable/ExpandableContent'
import type { ExpandableContentProps } from '../Expandable/ExpandableContent'
import { useExpandableContext } from '../Expandable/ExpandableContext'

export type ExpandableSectionContentProps = ExpandableContentProps & {
  contentExpandedClassName?: string,
}

export const ExpandableSectionContent = forwardRef<HTMLDivElement, ExpandableSectionContentProps>(function ExpandableSectionContent({
  className,
  contentExpandedClassName,
  ...props
}, ref) {
  const { isExpanded } = useExpandableContext()

  return (
    <ExpandableContent
      {...props}
      ref={ref}
      className={clsx('expandable-section-content', className, isExpanded && contentExpandedClassName)}
    />
  )
})
