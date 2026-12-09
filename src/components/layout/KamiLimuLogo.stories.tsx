import type { Meta, StoryObj } from '@storybook/react'
import { KamiLimuLogo } from './KamiLimuLogo'

const meta: Meta<typeof KamiLimuLogo> = {
  title: 'Layout/KamiLimuLogo',
  component: KamiLimuLogo,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof KamiLimuLogo>

export const Default: Story = {}

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark" className="bg-background p-6">
        <Story />
      </div>
    ),
  ],
}

export const OnGraduationStage: Story = {
  args: { tone: 'light', className: 'w-64' },
  decorators: [
    (Story) => (
      <div className="bg-teal-900 p-6">
        <Story />
      </div>
    ),
  ],
}

export const ShellSize: Story = {
  args: { className: 'w-44' },
}

export const ShellSizeDark: Story = {
  args: { className: 'w-44' },
  decorators: [
    (Story) => (
      <div data-theme="dark" className="bg-surface p-4">
        <Story />
      </div>
    ),
  ],
}
