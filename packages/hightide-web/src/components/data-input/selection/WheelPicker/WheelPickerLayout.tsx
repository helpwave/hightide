import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'

import { useWheelPickerContext } from './WheelPickerContext'
import { visibleRowSpan } from './wheelPickerMotion'

export type WheelPickerLayoutProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>

export const WheelPickerLayout = forwardRef(function WheelPickerLayout({
  className,
  children,
  onKeyDown,
  onBlur,
  style,
  ...props
}: WheelPickerLayoutProps, forwardedRef: Ref<HTMLDivElement>) {
  const { state, events, config, constraints } = useWheelPickerContext<unknown>()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const isLocked = constraints.interactionMode !== 'editable'
  const { inputId, isInvalid, isRequired, visibleRows, options } = config
  const rowSpan = visibleRowSpan(visibleRows)
  const activeId = options.find((option) => Object.is(option.value, state.value))?.id
  const pickerStyle = {
    ...style,
    '--wheel-picker-visible-span': rowSpan,
  } as CSSProperties

  return (
    <div
      {...props}
      ref={forwardedRef}
      id={inputId}
      role="listbox"
      tabIndex={isDisabled ? -1 : 0}
      aria-disabled={isDisabled || undefined}
      aria-invalid={isInvalid || undefined}
      aria-readonly={isReadOnly || undefined}
      aria-required={isRequired || undefined}
      aria-orientation="vertical"
      aria-activedescendant={activeId}
      data-disabled={isDisabled ? '' : undefined}
      data-invalid={isInvalid ? '' : undefined}
      data-readonly={isReadOnly ? '' : undefined}
      data-required={isRequired ? '' : undefined}
      data-looping={constraints.isLooping ? '' : undefined}
      className={clsx('wheel-picker-root', className)}
      style={pickerStyle}
      onBlur={(event) => {
        onBlur?.(event)
        events.interactionEnd()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || isLocked) {
          return
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          events.stepBy(1)
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          events.stepBy(-1)
        } else if (event.key === 'Home') {
          event.preventDefault()
          events.moveSelection('start')
        } else if (event.key === 'End') {
          event.preventDefault()
          events.moveSelection('end')
        }
      }}
    >
      {children}
    </div>
  )
})
