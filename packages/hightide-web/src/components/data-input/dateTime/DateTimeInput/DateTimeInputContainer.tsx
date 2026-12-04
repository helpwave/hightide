import clsx from 'clsx'
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { forwardRef, useEffect, useLayoutEffect, useState } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useDateTimeInputContext } from './DateTimeInputContext'

export type DateTimeInputContainerProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode,
}

const actionsWidthOf = (element: HTMLElement): string => {
  const width = element.getBoundingClientRect().width
  return width > 0 ? `${width}px` : '0px'
}

export const DateTimeInputContainer = forwardRef<HTMLDivElement, DateTimeInputContainerProps>(function DateTimeInputContainer({
  children,
  ...props
}, forwardedRef) {
  const { state, events, config, constraints } = useDateTimeInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const [actionsWidth, setActionsWidth] = useState('0px')

  useLayoutEffect(() => {
    const element = config.actionsRef.current
    if (!element) {
      setActionsWidth('0px')
      return
    }
    const measure = () => {
      const next = actionsWidthOf(element)
      setActionsWidth(current => (current === next ? current : next))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [config.actionsRef])

  useEffect(() => {
    if (constraints.interactionMode !== 'editable' && state.isOpen) {
      events.close()
    }
  }, [constraints.interactionMode, events, state.isOpen])

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([config.anchorRef, forwardedRef])}
      tabIndex={-1}
      onFocus={(event) => {
        props.onFocus?.(event)
        if (event.target === event.currentTarget && constraints.interactionMode !== 'disabled') {
          event.currentTarget.querySelector<HTMLElement>('.date-time-segment')?.focus()
        }
      }}
      data-value={PropsUtil.dataAttributes.bool(!!state.value)}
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
      className={clsx('date-time-input-container date-time-input input-element', props.className)}
      style={{
        '--actions-width': actionsWidth,
        ...props.style,
      } as CSSProperties}
    >
      {children}
    </div>
  )
})
