import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useState } from 'react'
import { Switch as SwitchComponent, type SwitchState } from '../../../src/components/data-input/boolean/Switch'
import { switchStateTransition } from '../../../src/components/data-input/boolean/Switch/SwitchState'
import type { InputInteractionMode } from '@helpwave/hightide-utils/interfaces'

const meta = {
  component: SwitchComponent,
  args: {
    interactionMode: 'editable' as InputInteractionMode,
    isInvalid: false,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
} satisfies Meta<typeof SwitchComponent>

export default meta
type Story = StoryObj<typeof meta>;

export const Switch: Story = {
  args: {
    initialValue: true,
  },
}

export const uncontrolled: Story = {
  args: {
    initialValue: true,
  },
}

export const controlledValue: Story = {
  render: function ControlledValue(args) {
    const [value, setValue] = useState(true)

    return (
      <SwitchComponent
        {...args}
        value={value}
        onValueChange={(next) => {
          args.onValueChange?.(next)
          setValue(next)
        }}
      />
    )
  },
}

export const controlledState: Story = {
  render: function ControlledState(args) {
    const interactionMode = args.interactionMode ?? 'editable'
    const [state, setState] = useState<SwitchState>({ value: true })

    return (
      <SwitchComponent.StateManager
        state={state}
        onEvent={(event) => setState((current) => switchStateTransition(current, { interactionMode }, event))}
        onInteractionEnd={args.onInteractionEnd}
        interactionMode={interactionMode}
        isInvalid={args.isInvalid}
        isRequired={args.isRequired}
      >
        <SwitchComponent.Trigger>
          <SwitchComponent.Track>
            <SwitchComponent.Thumb />
          </SwitchComponent.Track>
        </SwitchComponent.Trigger>
      </SwitchComponent.StateManager>
    )
  },
}
