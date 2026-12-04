import type { ComponentProps } from 'react'
import { forwardRef } from 'react'
import { Minus, Plus } from 'lucide-react'
import clsx from 'clsx'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { IconButton } from '../../../interaction/IconButton'
import { useNumberStepperInputContext } from './NumberStepperInputContext'
import type { NumberStepperInputLayoutMode } from './NumberStepperInputLayout'

export type NumberStepperInputStepButtonProps = Omit<ComponentProps<typeof IconButton>, 'icon' | 'onClick'> & {
  direction: -1 | 1,
  layout?: NumberStepperInputLayoutMode,
}

export const NumberStepperInputStepButton = forwardRef<HTMLButtonElement, NumberStepperInputStepButtonProps>(function NumberStepperInputStepButton({
  direction,
  layout = 'row',
  ...props
}, forwardedRef) {
  const translation = useHightideTranslation()
  const { events, constraints } = useNumberStepperInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'
  const isIncrement = direction === 1

  return (
    <IconButton
      {...props}
      ref={forwardedRef}
      type="button"
      size="sm"
      color="neutral"
      variant="tonal"
      disabled={isDisabled || isReadOnly}
      tooltip={translation(isIncrement ? 'increaseValue' : 'decreaseValue')}
      tooltipProps={{
        alignment: isIncrement && layout === 'col' ? 'top' : 'bottom',
        options: { avoidOverlap: false },
      }}
      data-layout={layout === 'col' ? 'col' : 'row'}
      icon={isIncrement ? Plus : Minus}
      onPointerDown={() => events.startScroll('button', direction)}
      onPointerUp={() => events.stopScroll('button', direction)}
      onPointerLeave={() => events.stopScroll('button', direction)}
      onPointerCancel={() => events.stopScroll('button', direction)}
      className={clsx('number-stepper-input-button', props.className)}
    />
  )
})

export const NumberStepperInputDecrement = forwardRef<HTMLButtonElement, Omit<NumberStepperInputStepButtonProps, 'direction'>>(function NumberStepperInputDecrement(
  props,
  forwardedRef
) {
  return (
    <NumberStepperInputStepButton
      {...props}
      ref={forwardedRef}
      direction={-1}
    />
  )
})

export const NumberStepperInputIncrement = forwardRef<HTMLButtonElement, Omit<NumberStepperInputStepButtonProps, 'direction'>>(function NumberStepperInputIncrement(
  props,
  forwardedRef
) {
  return (
    <NumberStepperInputStepButton
      {...props}
      ref={forwardedRef}
      direction={1}
    />
  )
})
