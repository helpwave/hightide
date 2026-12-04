import clsx from 'clsx'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { ColoringUtils } from '../../../../utils/coloring'
import { PropsUtil } from '../../../../utils/propsUtil'
import { useCheckboxContext } from './CheckboxContext'

export type CheckboxTriggerProps = HTMLAttributes<HTMLDivElement> & {
  isRounded?: boolean,
}

export const CheckboxTrigger = forwardRef<HTMLDivElement, CheckboxTriggerProps>(function CheckboxTrigger({
  isRounded = false,
  children,
  ...props
}, forwardedRef) {
  const { state, events, config, constraints } = useCheckboxContext()
  const { isInvalid, isRequired, size, isIndeterminate } = config
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const isInteractive = constraints.interactionMode === 'editable'

  return (
    <div
      {...props}
      ref={forwardedRef}
      id={config.inputId ?? props.id}
      onClick={(event) => {
        props.onClick?.(event)
        if (isInteractive) {
          events.toggle()
        }
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (!isInteractive) {
          return
        }
        if (event.key === ' ') {
          event.preventDefault()
          events.toggle()
        }
      }}
      data-checked={isIndeterminate ? 'indeterminate' : String(state.value)}
      data-size={size ?? undefined}
      data-rounded={isRounded ? '' : undefined}
      {...PropsUtil.dataAttributes.interactionStates({
        invalid: isInvalid,
        disabled: isDisabled,
        readOnly: isReadOnly,
        required: isRequired,
      })}
      role="checkbox"
      tabIndex={isDisabled ? -1 : 0}
      aria-checked={isIndeterminate ? 'mixed' : state.value}
      {...PropsUtil.aria.interactionStates({
        invalid: isInvalid,
        disabled: isDisabled,
        readOnly: isReadOnly,
        required: isRequired,
      }, props)}
      {...ColoringUtils.dataColoringMode('interactive')}
      className={clsx('checkbox', props.className)}
    >
      {children}
    </div>
  )
})
