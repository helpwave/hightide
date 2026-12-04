import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useState } from 'react'
import { TextInput, type TextInputState } from '../../../src/components/data-input/text/TextInput'
import { textInputStateTransition } from '../../../src/components/data-input/text/TextInput/TextInputState'
import type { InputInteractionMode } from '@helpwave/hightide-utils/interfaces'

const meta = {
  component: TextInput,
  args: {
    interactionMode: 'editable' as InputInteractionMode,
    isInvalid: false,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
    inputProps: {
      placeholder: 'Placeholder',
    },
  },
} satisfies Meta<typeof TextInput>

export default meta
type Story = StoryObj<typeof meta>;

export const input: Story = {
  args: {
    initialValue: '',
  },
}

export const controlledValue: Story = {
  render: function ControlledValue(args) {
    const [value, setValue] = useState('Controlled value')

    return (
      <TextInput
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
    const [state, setState] = useState<TextInputState>({ value: 'State value' })

    return (
      <TextInput.StateManager
        state={state}
        onEvent={(event) => setState((current) => textInputStateTransition(current, { interactionMode }, event))}
        interactionMode={interactionMode}
        isInvalid={args.isInvalid}
        isRequired={args.isRequired}
      >
        <TextInput.Input {...args.inputProps} />
      </TextInput.StateManager>
    )
  },
}
