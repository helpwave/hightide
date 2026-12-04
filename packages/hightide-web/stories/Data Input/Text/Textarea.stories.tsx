import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useState } from 'react'
import { Textarea, type TextareaState } from '../../../src/components/data-input/text/Textarea'
import { textareaStateTransition } from '../../../src/components/data-input/text/Textarea/TextareaState'
import type { InputInteractionMode } from '@helpwave/hightide-utils/interfaces'

const meta = {
  component: Textarea,
  args: {
    interactionMode: 'editable' as InputInteractionMode,
    isInvalid: false,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
    inputProps: {
      className: 'w-full',
      placeholder: 'Placeholder',
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>;

export const textarea: Story = {
  args: {
    initialValue: 'Text',
  },
}

export const uncontrolled: Story = {
  args: {
    initialValue: 'Text',
  },
}

export const controlledValue: Story = {
  render: function ControlledValue(args) {
    const [value, setValue] = useState('Controlled value')

    return (
      <Textarea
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
    const [state, setState] = useState<TextareaState>({ value: 'State value' })

    return (
      <Textarea.StateManager
        state={state}
        onEvent={(event) => setState((current) => textareaStateTransition(current, { interactionMode }, event))}
        onInteractionEnd={args.onInteractionEnd}
        interactionMode={interactionMode}
        isInvalid={args.isInvalid}
        isRequired={args.isRequired}
      >
        <Textarea.Input {...args.inputProps} />
      </Textarea.StateManager>
    )
  },
}
