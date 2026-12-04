import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useId, useState } from 'react'
import { Checkbox, type CheckboxState } from '../../../src/components/data-input/boolean/Checkbox'
import { PropsUtil } from '../../../src/utils/propsUtil'
import { checkboxStateTransition, type CheckboxConstraints } from '../../../src/components/data-input/boolean/Checkbox/CheckboxState'

const meta = {
  component: Checkbox,
  args: {
    isIndeterminate: false,
    isInvalid: false,
    isRounded: false,
    size: 'md',
    alwaysShowCheckIcon: false,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>;

export const uncontrolled: Story = {
  args: {
    initialValue: false,
  },
}

export const controlledValue: Story = {
  render: function ControlledValue(args) {
    const [value, setValue] = useState(false)

    return (
      <Checkbox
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

function CheckboxLabel({
  label,
  isRounded,
  alwaysShowCheckIcon,
}: {
  label: string,
  isRounded?: boolean,
  alwaysShowCheckIcon?: boolean,
}) {
  const { state, config, constraints, events } = Checkbox.useContext()
  const labelId = useId()
  const isInteractive = constraints.interactionMode === 'editable'
  const checked = config.isIndeterminate ? 'indeterminate' : String(state.value)
  const toggle = () => {
    if (isInteractive) {
      events.toggle()
    }
  }

  return (
    <div
      className="labelled-checkbox-container"
      data-checked={checked}
      data-size={config.size ?? undefined}
      {...PropsUtil.dataAttributes.interactionStates({
        invalid: config.isInvalid,
        required: config.isRequired,
      })}
      onClick={toggle}
    >
      <Checkbox.Trigger
        isRounded={isRounded}
        aria-labelledby={labelId}
        onClick={(event) => {
          event.stopPropagation()
        }}
        onKeyDown={(event) => {
          event.stopPropagation()
        }}
      >
        <Checkbox.Icon alwaysShowCheckIcon={alwaysShowCheckIcon} />
      </Checkbox.Trigger>
      <label
        id={labelId}
        className="labelled-checkbox-label"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          toggle()
        }}
      >
        {label}
      </label>
    </div>
  )
}

export const labelled: Story = {
  args: {
    initialValue: false,
  },
  render: function Labelled(args) {
    return (
      <Checkbox.StateManager
        value={args.value}
        initialValue={args.initialValue}
        onValueChange={args.onValueChange}
        isInvalid={args.isInvalid}
        isRequired={args.isRequired}
        size={args.size}
        isIndeterminate={args.isIndeterminate}
      >
        <CheckboxLabel
          label="Accept terms and conditions"
          isRounded={args.isRounded}
          alwaysShowCheckIcon={args.alwaysShowCheckIcon}
        />
      </Checkbox.StateManager>
    )
  },
}

export const controlledState: Story = {
  render: function ControlledState(args) {
    const checkboxConstraints: CheckboxConstraints = { interactionMode: args.interactionMode ?? 'editable' }
    const [state, setState] = useState<CheckboxState>({ value: false })

    return (
      <Checkbox.StateManager
        state={state}
        onEvent={(event) => setState((state) => checkboxStateTransition(state, checkboxConstraints, event))}
        isInvalid={args.isInvalid}
        isRequired={args.isRequired}
        size={args.size}
        isIndeterminate={args.isIndeterminate}
      >
        <Checkbox.Trigger isRounded={args.isRounded}>
          <Checkbox.Icon alwaysShowCheckIcon={args.alwaysShowCheckIcon} />
        </Checkbox.Trigger>
      </Checkbox.StateManager>
    )
  },
}
