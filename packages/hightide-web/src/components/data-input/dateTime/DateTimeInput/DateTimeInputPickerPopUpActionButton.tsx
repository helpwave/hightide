import { CalendarIcon } from 'lucide-react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { IconButton } from '../../../interaction/IconButton'
import { useDateTimeInputContext } from './DateTimeInputContext'

export function DateTimeInputPickerPopUpActionButton() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateTimeInputContext()
  const isEditable = constraints.interactionMode === 'editable'

  return (
    <IconButton
      tooltip={translation('sDateTimeSelect', { datetimeMode: state.mode })}
      variant="foreground"
      color="neutral"
      size="sm"
      disabled={!isEditable}
      onClick={() => events.open()}
      aria-haspopup="dialog"
      aria-expanded={state.isOpen}
      aria-controls={state.isOpen ? config.ids.popup : undefined}
      icon={CalendarIcon}
    />
  )
}
