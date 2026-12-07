import type { Ref } from 'react'
import { Button } from '../../../interaction/Button'
import { useTimePickerContext } from './TimePickerContext'

export type TimePickerTriggerProps = {
  onSelect: () => void,
  isSelected: boolean,
  label: string,
  selectedRef?: Ref<HTMLButtonElement>,
}

export function TimePickerTrigger({
  onSelect,
  isSelected,
  label,
  selectedRef,
}: TimePickerTriggerProps) {
  const { constraints } = useTimePickerContext()
  const isInteractive = constraints.interactionMode === 'editable'

  return (
    <Button
      size="sm"
      color={isSelected ? 'primary' : 'neutral'}
      ref={isSelected ? selectedRef : undefined}
      disabled={!isInteractive}
      onClick={() => {
        if (isInteractive) {
          onSelect()
        }
      }}
      className="min-w-16"
    >
      {label}
    </Button>
  )
}
