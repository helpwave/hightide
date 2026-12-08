import { forwardRef, useRef } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useTransitionState } from '../../../hooks/useTransitionState'
import { ExpandableContentPanel } from '../Expandable/ExpandableContentPanel'
import type { ExpandableContentPanelProps } from '../Expandable/ExpandableContentPanel'
import { useExpandableContext } from '../Expandable/ExpandableContext'

export type ExpandableSectionContentPanelProps = ExpandableContentPanelProps

export const ExpandableSectionContentPanel = forwardRef<HTMLDivElement, ExpandableSectionContentPanelProps>(function ExpandableSectionContentPanel({
  ...props
}, forwardedRef) {
  const { isExpanded } = useExpandableContext()
  const ref = useRef<HTMLDivElement | null>(null)
  const { transitionState } = useTransitionState({ isOpen: isExpanded, ref })

  return (
    <ExpandableContentPanel
      {...props}
      ref={ReactUtils.assingRefsBuilder([ref, forwardedRef])}
      data-state={transitionState}
    />
  )
})
