import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { action } from 'storybook/actions'
import { ExpandableContent, ExpandableRoot, ExpandableHeader } from '../../src/components/layout/Expandable'
import { range } from '@helpwave/hightide-utils/utils'

const meta = {
  component: ExpandableRoot,
} satisfies Meta<typeof ExpandableRoot>

export default meta
type Story = StoryObj<typeof meta>;

export const expandable: Story = {
  args: {
    disabled: false,
    onChange: action('onChange'),
  },
  render: (args) => (
    <ExpandableRoot {...args}>
      <ExpandableHeader>
        {'Label'}
      </ExpandableHeader>
      <ExpandableContent className="expandable-content-h-40">
        {range(5).map((value) => (
          <div key={value}>{`Item ${value}`}</div>
        ))}
      </ExpandableContent>
    </ExpandableRoot>
  ),
}

export const expandableInExpandable: Story = {
  args: {
    disabled: false,
    onExpandedChange: action('outer-onExpandedChange'),
  },
  render: (args) => (
    <ExpandableRoot {...args}>
      <ExpandableHeader>
        {'Outer section'}
      </ExpandableHeader>
      <ExpandableContent className="expandable-content-h-80">
        <ExpandableRoot onExpandedChange={action('inner-onExpandedChange')}>
          <ExpandableHeader>
            {'Inner section'}
          </ExpandableHeader>
          <ExpandableContent className="expandable-content-h-40">
            {range(3).map((value) => (
              <div key={value}>{`Nested item ${value}`}</div>
            ))}
          </ExpandableContent>
        </ExpandableRoot>
      </ExpandableContent>
    </ExpandableRoot>
  ),
}
