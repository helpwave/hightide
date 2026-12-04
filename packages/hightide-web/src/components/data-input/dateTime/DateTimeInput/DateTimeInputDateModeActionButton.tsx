import { ClockFading, ClockPlus } from 'lucide-react'
import { DateUtils } from '@helpwave/hightide-utils/utils'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { IconButton } from '../../../interaction/IconButton'
import { useDateTimeInputContext } from './DateTimeInputContext'

export function DateTimeInputDateModeActionButton() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateTimeInputContext()
  const zoned = (date: Date) => DateUtils.toZonedDate(date, config.timeZone)
  const unzoned = (date: Date) => DateUtils.fromZonedDate(date, config.timeZone)
  const hasFixedTime = (date: Date) => DateUtils.sameTime(zoned(date), config.fixedTime, true, true)
  const toDate = (date: Date) => unzoned(DateUtils.withTime(zoned(date), config.fixedTime))
  const toDateTime = (date: Date) => hasFixedTime(date)
    ? unzoned(DateUtils.withTime(zoned(date), zoned(new Date())))
    : date
  const isDate = state.mode === 'date'
  const isTime = state.mode === 'time'

  return (
    <IconButton
      size="sm"
      variant="foreground"
      color="neutral"
      disabled={isTime || constraints.interactionMode !== 'editable'}
      tooltip={isDate ? translation('addTime') : translation('withoutTime')}
      onClick={() => {
        const nextMode = isDate ? 'dateTime' : 'date'
        const nextValue = state.value
          ? (nextMode === 'date' ? toDate(state.value) : toDateTime(state.value))
          : null
        events.changeMode(nextMode, nextValue)
      }}
      icon={isDate ? ClockPlus : ClockFading}
    />
  )
}
