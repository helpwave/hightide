import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useState } from 'react'
import { range } from '@helpwave/hightide-utils/utils'

import { WheelPicker } from '../../../../src/components/data-input/selection/WheelPicker'

const options = range(60).map((item) => ({
  value: item,
  id: String(item),
  label: String(item),
}))

const meta = {
  component: WheelPicker<number>,
} satisfies Meta<typeof WheelPicker<number>>

export default meta
type Story = StoryObj<typeof meta>

export const wheelPicker: Story = {
  args: {
    interactionMode: 'editable',
    isInvalid: false,
    isRequired: false,
    isLooping: false,
    visibleRows: 1,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
    onLoop: action('onLoop'),
    options,
  },
  render: function WheelPickerStory({
    interactionMode,
    isInvalid,
    isRequired,
    isLooping,
    visibleRows,
    onValueChange,
    onInteractionEnd,
    onLoop,
    options: storyOptions,
  }) {
    const [value, setValue] = useState(55)
    return (
      <WheelPicker
        value={value}
        onValueChange={(next) => {
          setValue(next ?? 0)
          onValueChange?.(next)
        }}
        onInteractionEnd={onInteractionEnd}
        onLoop={onLoop}
        interactionMode={interactionMode}
        isInvalid={isInvalid}
        isRequired={isRequired}
        isLooping={isLooping}
        visibleRows={visibleRows}
        options={storyOptions}
      />
    )
  },
}
