import type { ForwardedRef } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import { PopUp, type PopUpPanelProps } from '../../../layout/PopUp/PopUp'
import { useMultiSelectController } from './MultiSelectContext'

export type MultiSelectPopUpProps = PopUpPanelProps

export const MultiSelectPopUp = forwardRef<HTMLDivElement, MultiSelectPopUpProps>(function MultiSelectPopUp(
  props,
  ref: ForwardedRef<HTMLDivElement>
) {
  const { state, events, config } = useMultiSelectController()

  return (
    <PopUp.Panel
      {...props}
      panelRef={ref}
      id={config.ids.content}
      isOpen={state.isOpen}
      anchor={config.triggerRef}
      forceMount={true}
      onClose={() => {
        events.setIsOpen(false)
        props.onClose?.()
      }}
      aria-labelledby={config.ids.trigger}
      className={clsx('multi-select-content', props.className)}
    >
      {props.children}
    </PopUp.Panel>
  )
})
