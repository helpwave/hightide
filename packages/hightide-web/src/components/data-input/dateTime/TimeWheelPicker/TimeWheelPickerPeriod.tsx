import { WheelPicker } from '../../selection/WheelPicker'
import { useTimeWheelPickerContext } from './TimeWheelPickerContext'

export function TimeWheelPickerPeriod() {
  const { state, events, constraints } = useTimeWheelPickerContext()
  if (constraints.is24HourFormat) {
    return null
  }
  const period = state.value.getHours() >= 12 ? 'pm' : 'am'
  const isLocked = constraints.interactionMode !== 'editable'

  return (
    <WheelPicker<'am' | 'pm'>
      value={period}
      interactionMode={constraints.interactionMode}
      onValueChange={(nextPeriod: 'am' | 'pm' | null) => {
        if (!isLocked && nextPeriod !== null) {
          events.setPeriod(nextPeriod)
        }
      }}
      options={[
        { value: 'am', label: 'AM' },
        { value: 'pm', label: 'PM' },
      ]}
    />
  )
}
