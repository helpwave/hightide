import { WheelPicker } from '../../selection/WheelPicker'
import { useDateWheelPickerContext } from './DateWheelPickerContext'

export function DateWheelPickerDayWheel() {
  const { state, events, config, constraints } = useDateWheelPickerContext()
  if (constraints.dayPrecision !== 'day') return null
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={state.value.getDate()}
      isLooping={config.isLooping}
      interactionMode={constraints.interactionMode}
      onValueChange={(day: number | null) => {
        if (!isLocked && day !== null) {
          events.setDay(day)
        }
      }}
      onLoop={({ direction }) => {
        if (!isLocked) {
          events.loopDay(direction)
        }
      }}
      options={config.days.map((day) => ({
        value: day,
        id: String(day),
        label: String(day).padStart(2, '0'),
      }))}
    />
  )
}
