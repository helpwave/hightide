import { action } from 'storybook/actions'
import { MultiSelect } from '../../../../src/components/data-input/selection/MultiSelect/MultiSelect'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  component: MultiSelect,
} satisfies Meta<typeof MultiSelect>

export default meta
type Story = StoryObj<typeof meta>;

const fruitOptions = [
  { value: 'Apple', label: 'Apple' },
  { value: 'Banana', label: 'Banana', disabled: true },
  { value: 'Cherry', label: 'Cherry' },
  { value: 'Dragonfruit', label: 'Dragonfruit', visual: { className: '!text-red-400' } },
  { value: 'Elderberry', label: 'Elderberry' },
  { value: 'Fig', label: 'Fig' },
  { value: 'Grapefruit', label: 'Grapefruit' },
  { value: 'Honeydew', label: 'Honeydew' },
  { value: 'Indianfig', label: 'Indianfig' },
  { value: 'Jackfruit', label: 'Jackfruit' },
  { value: 'Kiwifruit', label: 'Kiwifruit' },
  { value: 'Lemon', label: 'Lemon', disabled: true }
].sort((a, b) => a.value.localeCompare(b.value))

export const multiSelectChipDisplay: Story = {
  args: {
    initialValue: ['Apple', 'Cherry'],
    options: fruitOptions,
    interactionMode: 'editable',
    isInvalid: false,
    isRequired: false,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
  render: (args) => (
    <MultiSelect.StateManager
      options={fruitOptions}
      initialValue={args.initialValue}
      interactionMode={args.interactionMode}
      isInvalid={args.isInvalid}
      searchableThreshold={args.searchableThreshold}
      isRequired={args.isRequired}
      onValueChange={args.onValueChange}
      onInteractionEnd={args.onInteractionEnd}
    >
      <MultiSelect.ChipDisplayTrigger />
      <MultiSelect.PopUp>
        <MultiSelect.Searchbar />
        <MultiSelect.List />
      </MultiSelect.PopUp>
    </MultiSelect.StateManager>
  ),
}
