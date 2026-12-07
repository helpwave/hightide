import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { BadgeCheck } from 'lucide-react'
import { Card } from '../../../src/components/display-and-visualization/Card'

const meta: Meta<typeof Card> = {
  component: Card,
}

export default meta
type Story = StoryObj<typeof meta>;

export const card: Story = {
  args: {
    title: 'Card title',
    description: 'Optional description for the card.',
    size: 'md',
    leading: <BadgeCheck className="size-force-6" />,
    trailing: <BadgeCheck className="size-force-6" />,
  },
}

export const cardInCard: Story = {
  render: () => (
    <Card title="Outer card" className="max-w-md">
      <Card title="Inner card" description="Nested to show elevation." />
    </Card>
  ),
}
