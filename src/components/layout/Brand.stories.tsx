import type { Meta, StoryObj } from '@storybook/react'
import { Brand } from './Brand'

const meta: Meta<typeof Brand> = {
  title: 'Layout/Brand',
  component: Brand,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Brand>

export const Default: Story = {}

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark" className="bg-surface px-4">
        <Story />
      </div>
    ),
  ],
}
