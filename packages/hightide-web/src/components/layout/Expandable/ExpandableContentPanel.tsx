import type { CSSProperties, HTMLAttributes } from 'react'
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useExpandableContext } from './ExpandableContext'

export type ExpandableContentPanelProps = HTMLAttributes<HTMLDivElement> & {
  forceMount?: boolean,
  isClosingOnClick?: boolean,
  isAnimated?: boolean,
}

export const ExpandableContentPanel = forwardRef<HTMLDivElement, ExpandableContentPanelProps>(function ExpandableContentPanel({
  children,
  forceMount = false,
  isClosingOnClick = false,
  isAnimated = true,
  id,
  onClick,
  style,
  ...props
}, forwardedRef) {
  const { isExpanded, ids, setIds, setIsExpanded } = useExpandableContext()
  const panelRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)
  const [isMounted, setIsMounted] = useState(isExpanded || forceMount)
  if ((isExpanded || forceMount) && !isMounted) {
    setIsMounted(true)
  }
  if (!isAnimated && !(isExpanded || forceMount) && isMounted) {
    setIsMounted(false)
  }

  useEffect(() => {
    if (id) {
      setIds(prevState => ({ ...prevState, content: id }))
    }
  }, [id, setIds])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target !== panel || event.propertyName !== 'max-height') return
      if (!isExpanded && !forceMount) {
        setIsMounted(false)
      }
    }

    panel.addEventListener('transitionend', handleTransitionEnd)
    return () => panel.removeEventListener('transitionend', handleTransitionEnd)
  }, [forceMount, isExpanded])

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    const updateHeight = () => {
      setContentHeight(panel.scrollHeight)
    }

    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [isExpanded, isMounted])

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([panelRef, forwardedRef])}
      id={ids.content}
      data-expanded={isExpanded ? '' : undefined}
      data-animated={isAnimated ? '' : undefined}
      data-force-mount={forceMount ? '' : undefined}
      aria-hidden={isExpanded ? undefined : true}
      inert={isExpanded ? undefined : true}
      onClick={event => {
        onClick?.(event)
        if (isClosingOnClick) {
          setIsExpanded(false)
        }
      }}
      className={clsx('expandable-content-panel', props.className)}
      style={{
        ...style,
        '--expandable-content-height': `${contentHeight}px`,
      } as CSSProperties}
    >
      {isMounted && children}
    </div>
  )
})
