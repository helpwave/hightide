import { ClockFading, ClockPlus } from 'lucide-react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { IconButton } from '../../../interaction/IconButton'
import { useDateTimeInputContext } from './DateTimeInputContext'

export function DateTimeInputDateModeActionButton() {
  const translation = useHightideTranslation()
  const { state, events, constraints } = useDateTimeInputContext()
  const isDate = state.mode === 'date'
  const isTime = state.mode === 'time'

  if(isTime) return null

  return (
    <IconButton
      size="sm"
      variant="foreground"
      color="neutral"
      disabled={isTime || constraints.interactionMode !== 'editable'}
      tooltip={isDate ? translation('addTime') : translation('withoutTime')}
      onClick={() => events.changeMode(isDate ? 'dateTime' : 'date')}
      icon={isDate ? ClockPlus : ClockFading}
    />
  )
}
