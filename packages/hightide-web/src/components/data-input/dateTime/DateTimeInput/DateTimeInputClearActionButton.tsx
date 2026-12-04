import { X } from 'lucide-react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { IconButton } from '../../../interaction/IconButton'
import { useDateTimeInputContext } from './DateTimeInputContext'

export function DateTimeInputClearActionButton() {
  const translation = useHightideTranslation()
  const { state, events } = useDateTimeInputContext()
  const editingValue = state.isOpen ? state.dialogValue : state.value
  if (state.value == null || editingValue == null) return null

  return (
    <IconButton
      className="date-time-input-clear"
      tooltip={translation('clearValue')}
      variant="foreground"
      color="neutral"
      size="sm"
      onClick={() => {
        events.changeValue(null)
        events.close()
        events.interactionEnd()
      }}
      icon={X}
    />
  )
}
