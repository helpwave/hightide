import type { ForwardedRef } from 'react'
import { forwardRef } from 'react'
import clsx from 'clsx'
import { PopUp, type PopUpPanelProps } from '../../../layout/PopUp/PopUp'
import { useComboboxController } from './ComboboxContext'

export type ComboboxPopUpProps = PopUpPanelProps

export const ComboboxPopUp = forwardRef<HTMLDivElement, ComboboxPopUpProps>(function ComboboxPopUp(
  props,
  ref: ForwardedRef<HTMLDivElement>
) {
  const { state, events, config } = useComboboxController()

  return (
    <PopUp.Panel
      {...props}
      panelRef={ref}
      id={config.ids.popup}
      isOpen={state.isOpen}
      anchor={config.searchbarRef}
      focusTrapOptions={{ active: false, ...props.focusTrapOptions }}
      onClose={() => {
        events.setIsOpen(false)
        props.onClose?.()
      }}
      aria-labelledby={config.ids.trigger}
      className={clsx('combobox-popup', props.className)}
    >
      {props.children}
    </PopUp.Panel>
  )
})
