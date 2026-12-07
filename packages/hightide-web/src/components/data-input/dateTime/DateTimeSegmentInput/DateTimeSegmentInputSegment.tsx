import clsx from 'clsx'
import type { CSSProperties, InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { PropsUtil } from '../../../../utils/propsUtil'
import {
  formatSegment,
  segmentBounds,
  segmentIndexInLayout,
  timeUnitTranslationKey,
  type DateTimeSegmentType
} from '../dateTimeSegments'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'

export type DateTimeSegmentInputSegmentProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue'> & {
  type: DateTimeSegmentType,
}

export const DateTimeSegmentInputSegment = forwardRef<HTMLInputElement, DateTimeSegmentInputSegmentProps>(function DateTimeSegmentInputSegment({
  type,
  ...props
}, forwardedRef) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateTimeSegmentInputContext()
  const isShown = segmentIndexInLayout(config.segmentLayout, type) >= 0
  if (!isShown) return null
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const bounds = segmentBounds(type, state.editValue.values, constraints.is24HourFormat)
  const numericValue = state.editValue.values[type]
  const display = formatSegment(type, state.editValue.values, state.editValue.buffer, config.locale)
  const isPlaceholder = numericValue === undefined && state.editValue.buffer?.type !== type
  const isActive = state.selectedSegment === type
  const label = type === 'dayPeriod'
    ? translation('dayPeriod')
    : translation(timeUnitTranslationKey[type], { count: 1 })

  return (
    <input
      {...props}
      ref={ReactUtils.assingRefsBuilder([
        forwardedRef,
        (element) => {
          config.segmentRefs.current[type] = element
        },
      ])}
      type="text"
      inputMode={type === 'dayPeriod' ? 'text' : 'numeric'}
      autoComplete="off"
      spellCheck={false}
      disabled={isDisabled}
      readOnly={isReadOnly}
      role="spinbutton"
      value={display}
      aria-label={label}
      aria-valuemin={type === 'dayPeriod' ? undefined : bounds.min}
      aria-valuemax={type === 'dayPeriod' ? undefined : bounds.max}
      aria-valuenow={numericValue}
      aria-valuetext={display}
      data-active={PropsUtil.dataAttributes.bool(isActive)}
      data-placeholder={PropsUtil.dataAttributes.bool(isPlaceholder)}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (events.segmentKeyDown(type, event.key, event.shiftKey)) {
          event.preventDefault()
        }
      }}
      onChange={(event) => {
        props.onChange?.(event)
        events.changeSegmentValue(type, event.target.value)
      }}
      onFocus={(event) => {
        props.onFocus?.(event)
        events.focusSegment(type)
      }}
      onBlur={(event) => {
        props.onBlur?.(event)
        events.blurSegment(event.relatedTarget)
      }}
      className={clsx('date-time-segment', props.className)}
      style={{
        ...props.style,
        '--segment-length': display.length,
      } as CSSProperties}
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
    />
  )
})
