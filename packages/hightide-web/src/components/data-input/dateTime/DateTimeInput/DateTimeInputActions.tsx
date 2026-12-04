import type { ReactNode } from 'react'
import { DateTimeInputClearActionButton } from './DateTimeInputClearActionButton'
import { DateTimeInputPickerPopUpActionButton } from './DateTimeInputPickerPopUpActionButton'
import { useDateTimeInputContext } from './DateTimeInputContext'

const defaultActions = [
  <DateTimeInputClearActionButton key="clear" />,
  <DateTimeInputPickerPopUpActionButton key="picker" />,
]

export type DateTimeInputActionsProps = {
  actions?: ReactNode[],
}

export function DateTimeInputActions({ actions = defaultActions }: DateTimeInputActionsProps) {
  const { config } = useDateTimeInputContext()

  return (
    <div ref={config.actionsRef} className="data-time-actions-container">
      {actions}
    </div>
  )
}
