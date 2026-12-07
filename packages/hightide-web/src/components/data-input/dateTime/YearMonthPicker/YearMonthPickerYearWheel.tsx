import { WheelPicker } from '../../selection/WheelPicker'
import { useYearMonthPickerContext } from './YearMonthPickerContext'

export function YearMonthPickerYearWheel() {
  const { state, events, config, constraints } = useYearMonthPickerContext()
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={state.value.getFullYear()}
      interactionMode={constraints.interactionMode}
      onValueChange={(year: number | null) => {
        if (!isLocked && year !== null) {
          events.setYear(year)
        }
      }}
      options={config.years.map((year) => ({
        value: year,
        id: String(year),
        label: String(year),
      }))}
    />
  )
}
