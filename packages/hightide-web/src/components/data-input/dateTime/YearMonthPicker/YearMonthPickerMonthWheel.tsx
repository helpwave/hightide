import { WheelPicker } from '../../selection/WheelPicker'
import { useYearMonthPickerContext } from './YearMonthPickerContext'

export function YearMonthPickerMonthWheel() {
  const { state, events, config, constraints } = useYearMonthPickerContext()
  if (constraints.dayPrecision === 'year') return null
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={state.value.getMonth()}
      interactionMode={constraints.interactionMode}
      onValueChange={(month: number | null) => {
        if (!isLocked && month !== null) {
          events.setMonth(month)
        }
      }}
      options={config.months.map((month) => ({
        value: month,
        id: String(month),
        label: config.monthNames[month] ?? String(month),
      }))}
    />
  )
}
