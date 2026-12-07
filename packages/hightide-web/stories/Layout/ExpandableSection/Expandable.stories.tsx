import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { ExpandableSection } from '../../../src/components/layout/ExpandableSection'
import { range } from '@helpwave/hightide-utils/utils'

const meta = {
  component: ExpandableSection,
} satisfies Meta<typeof ExpandableSection>

export default meta
type Story = StoryObj<typeof meta>;

export const expandable: Story = {
  args: {
    trigger: 'Label',
    disabled: false,
    onExpandedChange: action('onExpandedChange'),
  },
  render: (args) => (
    <ExpandableSection {...args} contentProps={{ className: 'expandable-content-h-40' }}>
      {range(5).map((value) => (
        <div key={value}>{`Item ${value}`}</div>
      ))}
    </ExpandableSection>
  ),
}

export const expandableInExpandable: Story = {
  args: {
    trigger: 'Outer section',
    disabled: false,
    onExpandedChange: action('outer-onExpandedChange'),
  },
  render: (args) => (
    <ExpandableSection {...args} contentProps={{ className: 'expandable-content-h-80' }}>
      <ExpandableSection
        trigger="Inner section"
        onExpandedChange={action('inner-onExpandedChange')}
        contentProps={{ className: 'expandable-content-h-40' }}
      >
        {range(3).map((value) => (
          <div key={value}>{`Nested item ${value}`}</div>
        ))}
      </ExpandableSection>
    </ExpandableSection>
  ),
}
