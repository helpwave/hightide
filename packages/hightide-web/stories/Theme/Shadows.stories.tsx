import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Theme/Shadows',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const shadows: Story = {
  render: () => (
    <div className="flex-col-8">
      <div className="flex-row-12 gap-16 flex-wrap items-end p-12 bg-surface rounded-lg">
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-base" />
          <span className="typography-caption-sm text-description">surface-base</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-elevated" />
          <span className="typography-caption-sm text-description">surface-elevated</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-raised" />
          <span className="typography-caption-sm text-description">surface-raised</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-floating" />
          <span className="typography-caption-sm text-description">surface-floating</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-overlay" />
          <span className="typography-caption-sm text-description">surface-overlay</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-base elevation-5" />
          <span className="typography-caption-sm text-description">elevation-5</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface surface-base elevation-6" />
          <span className="typography-caption-sm text-description">elevation-6</span>
        </div>
      </div>
      <div className="flex-row-12 gap-16 flex-wrap items-end p-12 bg-surface rounded-lg">
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-2xs hover:shadow-xs" />
          <span className="typography-caption-sm text-description">shadow-2xs</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-xs hover:shadow-sm" />
          <span className="typography-caption-sm text-description">shadow-xs</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-sm hover:shadow" />
          <span className="typography-caption-sm text-description">shadow-sm</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow hover:shadow-md" />
          <span className="typography-caption-sm text-description">shadow</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-md hover:shadow-lg" />
          <span className="typography-caption-sm text-description">shadow-md</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-lg hover:shadow-xl" />
          <span className="typography-caption-sm text-description">shadow-lg</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-xl hover:shadow-2xl" />
          <span className="typography-caption-sm text-description">shadow-xl</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-2xl hover:shadow-strong" />
          <span className="typography-caption-sm text-description">shadow-2xl</span>
        </div>
      </div>
      <div className="flex-row-12 gap-16 flex-wrap items-end p-12 rounded-lg">
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-2xs hover:shadow-xs" />
          <span className="typography-caption-sm text-description">shadow-2xs</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-xs hover:shadow-sm" />
          <span className="typography-caption-sm text-description">shadow-xs</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-sm hover:shadow" />
          <span className="typography-caption-sm text-description">shadow-sm</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow hover:shadow-md" />
          <span className="typography-caption-sm text-description">shadow</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-md hover:shadow-lg" />
          <span className="typography-caption-sm text-description">shadow-md</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-lg hover:shadow-xl" />
          <span className="typography-caption-sm text-description">shadow-lg</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-xl hover:shadow-2xl" />
          <span className="typography-caption-sm text-description">shadow-xl</span>
        </div>
        <div className="flex-col-3 items-center">
          <div className="h-24 w-24 rounded-lg bg-surface shadow-2xl hover:shadow-strong" />
          <span className="typography-caption-sm text-description">shadow-2xl</span>
        </div>
      </div>
    </div>
  ),
}
