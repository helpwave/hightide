import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { useLocalizedDateTimeFormatter } from '../../global-contexts/localization/forward-exports'

type TimeDisplayMode = 'daysFromToday' | 'date' | 'time'

type TimeDisplayProps = {
  date: Date,
  mode?: TimeDisplayMode,
}

const startOfLocalDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate())

export const TimeDisplay = ({
  date,
  mode = 'daysFromToday',
}: TimeDisplayProps) => {
  const translation = useHightideTranslation()
  const formatTime = useLocalizedDateTimeFormatter({ type: 'absolute', shown: 'time' })

  const difference = startOfLocalDay(new Date()).valueOf() - startOfLocalDay(date).valueOf()
  const isBefore = difference > 0
  const differenceInDays = Math.floor(Math.abs(difference) / (1000 * 3600 * 24))

  let displayString
  if (differenceInDays === 0) {
    displayString = translation('time.today')
  } else if (differenceInDays === 1) {
    displayString = isBefore ? translation('time.yesterday') : translation('time.tomorrow')
  } else {
    displayString = isBefore ? translation('time.agoDays', { days: differenceInDays }) : translation('time.inDays', { days: differenceInDays })
  }
  const monthToTranslation: { [key: number]: string } = {
    0: translation('time.january'),
    1: translation('time.february'),
    2: translation('time.march'),
    3: translation('time.april'),
    4: translation('time.may'),
    5: translation('time.june'),
    6: translation('time.july'),
    7: translation('time.august'),
    8: translation('time.september'),
    9: translation('time.october'),
    10: translation('time.november'),
    11: translation('time.december')
  } as const

  const timeString = formatTime(date)

  let fullString
  if (mode === 'daysFromToday') {
    fullString = `${timeString} - ${displayString}`
  } else if (mode === 'time') {
    fullString = timeString
  } else {
    fullString = `${date.getDate()}. ${monthToTranslation[date.getMonth()]} ${date.getFullYear()}`
  }

  return (<span>{fullString}</span>)
}
