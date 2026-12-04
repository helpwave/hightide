import type { ForwardedRef } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import { PopUp, type PopUpPanelProps } from '../../../layout/PopUp/PopUp'
import { useSelectController } from './SelectContext'

export type SelectPopUpProps = PopUpPanelProps

export const SelectPopUp = forwardRef<HTMLDivElement, SelectPopUpProps>(function SelectPopUp(
  props,
  ref: ForwardedRef<HTMLDivElement>
) {
  const { state, events, config } = useSelectController()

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
      className={clsx('select-content', props.className)}
    >
      {props.children}
    </PopUp.Panel>
  )
})
