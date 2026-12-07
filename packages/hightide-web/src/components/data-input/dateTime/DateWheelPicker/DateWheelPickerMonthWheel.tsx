import { WheelPicker } from '../../selection/WheelPicker'
import { useDateWheelPickerContext } from './DateWheelPickerContext'

export function DateWheelPickerMonthWheel() {
  const { state, events, config, constraints } = useDateWheelPickerContext()
  if (constraints.dayPrecision === 'year') return null
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker
      value={state.value.getMonth()}
      isLooping={config.isLooping}
      interactionMode={constraints.interactionMode}
      onValueChange={(month: number | null) => {
        if (!isLocked && month !== null) {
          events.setMonth(month)
        }
      }}
      onLoop={({ direction }) => {
        if (!isLocked) {
          events.loopMonth(direction)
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
