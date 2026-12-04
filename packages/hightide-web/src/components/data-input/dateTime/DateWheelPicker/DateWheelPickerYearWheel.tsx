import { WheelPicker } from '../../selection/WheelPicker'
import { useDateWheelPickerContext } from './DateWheelPickerContext'

export function DateWheelPickerYearWheel() {
  const { state, events, config, constraints } = useDateWheelPickerContext()
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={state.value.getFullYear()}
      isLooping={config.isLooping}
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
