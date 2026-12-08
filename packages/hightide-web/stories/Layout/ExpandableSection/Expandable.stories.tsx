import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { range } from '@helpwave/hightide-utils/utils'
import { Expandable } from '../../../src/components/layout/Expandable'
import { ExpandableSection } from '../../../src/components/layout/ExpandableSection'
import { Button } from '../../../src/components/user-interaction/Button'

const meta = {
  component: ExpandableSection,
} satisfies Meta<typeof ExpandableSection>

export default meta
type Story = StoryObj<typeof meta>

export const expandable: Story = {
  args: {
    trigger: 'Label',
    disabled: false,
    onExpandedChange: action('onExpandedChange'),
  },
  render: (args) => (
    <ExpandableSection {...args} contentProps={{ isAnimated: true }}>
      {range(5).map((value) => (
        <div key={value}>{`Item ${value}`}</div>
      ))}
    </ExpandableSection>
  ),
}

export const customTrigger: Story = {
  args: {
    trigger: 'Show items',
    disabled: false,
    onExpandedChange: action('onExpandedChange'),
  },
  render: () => (
    <Expandable.Root onExpandedChange={action('onExpandedChange')}>
      <div className="flex-row-16 items-start">
        <Expandable.Trigger>
          {({ isExpanded, props }) => (
            <Button {...props} coloringStyle="outline">
              {isExpanded ? 'Hide items' : 'Show items'}
            </Button>
          )}
        </Expandable.Trigger>
        <Expandable.ContentPanel>
          <Expandable.Content className="flex-col-2 p-2 bg-surface rounded-lg">
            {range(5).map((value) => (
              <div key={value}>{`Item ${value}`}</div>
            ))}
          </Expandable.Content>
        </Expandable.ContentPanel>
      </div>
    </Expandable.Root>
  ),
}

export const scrollableContent: Story = {
  args: {
    trigger: 'Items',
    disabled: false,
    onExpandedChange: action('onExpandedChange'),
  },
  render: (args) => (
    <ExpandableSection {...args} contentProps={{ className: 'max-h-48 overflow-hidden' }}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {range(24).map((value) => (
          <div key={value}>{`Item ${value}`}</div>
        ))}
      </div>
      <div className="flex-row-2">
        <Button coloringStyle="outline">Cancel</Button>
        <Button>Apply</Button>
      </div>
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
    <ExpandableSection {...args}>
      <ExpandableSection
        trigger="Inner section"
        onExpandedChange={action('inner-onExpandedChange')}
      >
        {range(3).map((value) => (
          <div key={value}>{`Nested item ${value}`}</div>
        ))}
      </ExpandableSection>
    </ExpandableSection>
  ),
}
